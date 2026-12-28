// 光：太陽＋空。影の計算を差し替えて、空の明かりにも影をつける（軒下・玄関・木の下が自然に暗くなる）
// 使う質感は MeshStandardMaterial / MeshPhysicalMaterial だけ
import { THREE, isTouch } from './common.js';

export const NSKY = 4;           // 空の明かりの本数（動かしているとき）
const TAPS_SUN = isTouch ? 7 : 9, TAPS_SKY = 4;

const C = THREE.ShaderChunk;
let patched = false;
export function patchShaders() {
  if (patched) return; patched = true;
  // 影：画素ごとに向きを変えた渦の並びで読む（ふちがなめらか）
  const a = C.shadowmap_pars_fragment.indexOf('float getShadow('), b = C.shadowmap_pars_fragment.indexOf('vec2 cubeToUV');
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.slice(0, a) + /* glsl */`
	float ybNoise() { return 6.2831853 * fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ); }
	float getShadowN( sampler2D m, vec2 size, float bias, float radius, vec4 co, const int n ) {
		co.xyz /= co.w; co.z += bias;
		if ( co.x < 0.0 || co.x > 1.0 || co.y < 0.0 || co.y > 1.0 || co.z > 1.0 ) return 1.0;
		float s = 0.0, ph = ybNoise(); vec2 tx = radius / size;
		for ( int k = 0; k < n; k ++ ) { float r = sqrt( ( float( k ) + 0.5 ) / float( n ) ), t = float( k ) * 2.3999632 + ph; s += texture2DCompare( m, co.xy + vec2( cos( t ), sin( t ) ) * r * tx, co.z ); }
		return s / float( n );
	}
	float getShadow( sampler2D m, vec2 size, float inten, float bias, float radius, vec4 co ) { return mix( 1.0, getShadowN( m, size, bias, radius, co, ${TAPS_SUN} ), inten ); }
	` + C.shadowmap_pars_fragment.slice(b);
  // 平行光の1本目＝太陽。2本目からは空の明かり（つやは出さず、面の明るさだけ足す）
  C.lights_fragment_begin = C.lights_fragment_begin.replace(/#if \( NUM_DIR_LIGHTS > 0 \)[\s\S]*?#pragma unroll_loop_end\s*#endif/, /* glsl */`
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	float ybS = 1.0;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		ybS = 1.0;
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		if ( receiveShadow ) ybS = getShadowN( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ], UNROLLED_LOOP_INDEX == 0 ? ${TAPS_SUN} : ${TAPS_SKY} );
		#endif
		#if UNROLLED_LOOP_INDEX == 0
		directLight.color *= ybS;
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
		#else
		ybSky += ybS * ${(1 / NSKY).toFixed(4)};
		reflectedLight.directDiffuse += saturate( dot( geometryNormal, directLight.direction ) ) * ybS * directLight.color * BRDF_Lambert( material.diffuseColor );
		#endif
	}
	#pragma unroll_loop_end
#endif`).replace('IncidentLight directLight;', 'IncidentLight directLight; float ybSky = 0.0;')
    .replace('irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );', 'irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal ) * mix( 0.35, 1.0, ybSky );');
  // 空の写り込み：空が見えない所では弱める。面の明るさは上の「空の明かり」でつけるので、ここでは足さない
  C.lights_fragment_maps = C.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '')
    .replace('radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * mix( 0.18, 1.0, ybSky );');
  // 仕上げの色：製品の色をできるだけ変えずに、白とびだけを丸める。暗い所を少し締める
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/, TONE);
}
export const TONE = /* glsl */`
vec3 CustomToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	float l = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
	color = max( mix( vec3( l ), color, 1.06 ), 0.0 );                       // 色を少しだけ濃く
	color = mix( color, color * color / ( color + 0.045 ) * 1.045, 0.55 );   // 影を締める
	float p = max( color.r, max( color.g, color.b ) ); const float s = 0.72;
	if ( p > s ) { float d = 1.0 - s, np = 1.0 - d * d / ( p + d - s ); color *= np / p; float g = 1.0 - 1.0 / ( 0.18 * ( p - np ) + 1.0 ); color = mix( color, vec3( np ), g ); }
	return color;
}`;

// 天気ごとの光。sun：方角（南から東回り・度）と高さ（度）
export const LIGHTS = {
  sunny:  { az: -34, el: 43, sun: 4.7, sunCol: [1, .92, .80], sky: 1.32, skyCol: [.74, .87, 1.08], bounce: .42, bounceCol: [.86, .84, .66], fog: '#c3d5e4', fogD: .0030, soft: 1.5, exp: 1.07,
    top: '#2f6fb4', mid: '#7fb0dc', hor: '#dbe6ec', cloud: .50, cloudCol: '#ffffff', cloudSh: '#a9b7c6', envI: 1 },
  cloudy: { az: -34, el: 55, sun: .55, sunCol: [1, .98, .95], sky: 2.55, skyCol: [.93, .97, 1.03], bounce: .5, bounceCol: [.85, .87, .8], fog: '#c6ccd1', fogD: .0060, soft: 9, exp: 1.12,
    top: '#8d9aa6', mid: '#b3bcc4', hor: '#d9dddf', cloud: .97, cloudCol: '#e9edf0', cloudSh: '#8e98a2', envI: 1 },
  dusk:   { az: -62, el: 15, sun: 3.5, sunCol: [1, .60, .30], sky: .78, skyCol: [.72, .78, 1.12], bounce: .3, bounceCol: [1, .74, .55], fog: '#e3b595', fogD: .0048, soft: 2.2, exp: 1.32,
    top: '#33507f', mid: '#8d8fae', hor: '#f3bd8c', cloud: .56, cloudCol: '#ffd9b8', cloudSh: '#8d7f97', envI: 1 },
};
export function sunDir(L) { const a = L.az * Math.PI / 180, e = L.el * Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); }

// 空の絵（全天の1枚絵）。背景と写り込みに使う
const SKY_FS = /* glsl */`
precision highp float; varying vec2 vUv; uniform vec3 cT, cM, cH, cC, cS, sC, sD; uniform float cov, disc;
float h2( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * f * ( f * ( f * 6. - 15. ) + 10. ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + 1. ), f.x ), f.y ); }
float fbm( vec2 p ) { float a = .5, s = 0.; mat2 m = mat2( .8, .6, -.6, .8 ); for ( int i = 0; i < 6; i ++ ) { s += a * n2( p ); p = m * p * 2.03 + 7.1; a *= .5; } return s; }
void main() {
	float ph = ( vUv.x - .5 ) * 6.2831853, th = ( vUv.y - .5 ) * 3.14159265;
	vec3 d = vec3( cos( th ) * cos( ph ), sin( th ), cos( th ) * sin( ph ) );
	float y = max( d.y, 0. ); vec3 c = mix( cH, cM, smoothstep( 0., .22, y ) ); c = mix( c, cT, smoothstep( .12, .95, y ) );
	float s = max( dot( d, sD ), 0. );
	c += sC * ( pow( s, 6. ) * .10 + pow( s, 60. ) * .25 );
	if ( d.y > .005 ) {
		vec2 p = d.xz / ( d.y + .16 ) * 1.35; vec2 w = vec2( fbm( p * .7 + 3.1 ), fbm( p * .7 + 9.7 ) );
		float f = fbm( p + w * 1.1 ), f2 = fbm( p + w * 1.1 + sD.xz * .16 );
		float a = smoothstep( 1. - cov, 1. - cov + .26, f );
		float lit = clamp( .62 + ( f - f2 ) * 3.2, 0., 1. );
		vec3 cc = mix( cS, cC, lit ) + sC * pow( s, 10. ) * .35;
		c = mix( c, cc, a * smoothstep( .0, .16, d.y ) * .92 );
	}
	c += sC * disc * smoothstep( .9994, .9998, s );
	if ( d.y < 0. ) c = mix( cH, vec3( .20, .24, .13 ), smoothstep( 0., -.12, d.y ) );
	gl_FragColor = vec4( c, 1. );
}`;
export function makeSky(renderer, L, { w = isTouch ? 1536 : 2048 } = {}) {
  const col = h => new THREE.Color(h); const S = sunDir(L);
  const mk = (width, disc) => {
    const rt = new THREE.WebGLRenderTarget(width, width / 2, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, wrapS: THREE.RepeatWrapping });
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fragmentShader: SKY_FS, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      uniforms: { cT: { value: col(L.top) }, cM: { value: col(L.mid) }, cH: { value: col(L.hor) }, cC: { value: col(L.cloudCol) }, cS: { value: col(L.cloudSh) }, sC: { value: new THREE.Vector3(...L.sunCol) }, sD: { value: S }, cov: { value: L.cloud }, disc: { value: disc } } });
    const sc = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q);
    const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(sc, new THREE.Camera()); renderer.setRenderTarget(old);
    m.dispose(); q.geometry.dispose(); rt.texture.mapping = THREE.EquirectangularReflectionMapping; return rt;
  };
  const bg = mk(w, 0), e = mk(512, 6);
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromEquirectangular(e.texture); pm.dispose(); e.dispose();
  return { bg, env, dispose() { bg.dispose(); env.dispose(); } };
}
