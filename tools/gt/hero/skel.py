import json,struct,numpy as np,sys
def glb(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bn=b[20+n+8:]; return j,bn
def acc(j,bn,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; T={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1',5120:'i1',5122:'<i2'}[a['componentType']]; n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride'); dt=np.dtype(T)
    if st and st!=dt.itemsize*n: return np.stack([np.frombuffer(bn,dt,n,o+k*st) for k in range(a['count'])])
    return np.frombuffer(bn,dt,n*a['count'],o).reshape(a['count'],n)
def skel(p):
    j,bn=glb(p); W={}
    def M(n):
        if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
        m=np.eye(4); x,y,z,w=n.get('rotation',[0,0,0,1]); s=n.get('scale',[1,1,1]); R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]); m[:3,:3]=R*np.array(s); m[:3,3]=n.get('translation',[0,0,0]); return m
    def walk(i,P): W[i]=P@M(j['nodes'][i]); [walk(c,W[i]) for c in j['nodes'][i].get('children',[])]
    for r in j['scenes'][0]['nodes']: walk(r,np.eye(4))
    sk=j['skins'][0]; ib=acc(j,bn,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); names=[j['nodes'][i]['name'] for i in sk['joints']]
    bind={n:np.linalg.inv(ib[k]) for k,n in enumerate(names)}; return j,bn,names,bind,{j['nodes'][i]['name']:W[i] for i in sk['joints']}
if __name__=='__main__':
    for g in 'mf':
        j,bn,names,bind,W=skel(f'/tmp/claude-0/x/hero/old_{g}.glb'); print(g,len(j['skins']),[(n,np.round(bind[n][:3,3],3).tolist(),np.round(W[n][:3,3],3).tolist()) for n in ['pelvis','spine_03','Head','upperarm_l','lowerarm_l','hand_l','middle_01_l','thigh_l','calf_l','foot_l','ball_l']])
