import sys; sys.argv=['x']
exec(open('/tmp/claude-0/s/271456618589/scratchpad/work/film_m.py').read().split("if __name__")[0])
r.resolution_x,r.resolution_y=1120,630; o={}
for s in('s3','s7'):
    for f in range(SHOTS[s]):
        pose(s,f)
        if s=='s7': lab('old',-CW+BAY*.5,Y['pan']+.16,.001)
        if s=='s3': lab('pan',-CW+BAY*2.62,Y['pan']+.62,.001)   # 引き出し線が重ならない位置
        if s=='s3': u_=-CW+BAY*2; lab('noj',-CW+BAY*2.86,Y['noj']+.085,-.002); lab('raf',-CW+BAY*3,.018,-.015); lab('cap2',u_+.004,Y['cap']+.10,.0262); lab('hole',u_+.002,Y['cap']+.004,.015); lab('clip2',u_+.0184,Y['pan']+.045,.030); lab('pan2',u_-.10,Y['pan']+.03,.002)
        o[f'{s}_{f}']=dict(PTS)
json.dump(o,open(W_+'pts_pre_m.json','w')); print('ok')
