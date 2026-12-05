"""Verifica il certificato finito per 37a1, −427, 3. Python e SymPy."""
from functools import cache
from itertools import product
from math import comb
from pathlib import Path
import json

from sympy import Matrix, Rational, cyclotomic_poly

DATA = Path(__file__).with_name("testimoni_norma.json")
I2 = Rational(1, 2)
E19 = Rational(1, 19)
# Columns in (1, i, j, ij), i²=-19, j²=-37.
ORDER = Matrix.hstack(
    Matrix([1, 0, 0, 0]), Matrix([I2, I2, 0, 0]),
    Matrix([0, E19, 0, -E19]), Matrix([-I2, E19 / 2, I2, -E19 / 2]),
)
INV_ORDER = ORDER.inv()
LABEL = [0, -1, 1]
GAUSS = [(1, 0), (0, 1), (-1, 0), (0, -1)]


def bmul(x, y):
    a, b, c, d = x
    e, f, g, h = y
    return Matrix([
        a*e - 19*b*f - 37*c*g - 703*d*h,
        a*f + b*e + 37*(c*h-d*g),
        a*g + c*e - 19*(b*h-d*f),
        a*h + d*e + b*g-c*f,
    ])


def conjugate(x):
    return Matrix([x[0], -x[1], -x[2], -x[3]])


def norm(r):
    a, b, c, d = ORDER * Matrix(r)
    return a*a + 19*b*b + 37*c*c + 703*d*d


@cache
def root(q):
    """Unique t ≡ 1 mod 3 and 5 t² + 37 ≡ 0 mod q."""
    if q == 3:
        return 1
    old = q // 3
    return next(root(old) + j*old for j in range(3)
                if (5*(root(old)+j*old)**2+37) % q == 0)


def oprod(x, y, q):
    a, b = x
    c, d = y
    return ((a*c-5*b*d) % q, (a*d+b*c+b*d) % q)


def modmat(r, q):
    x, y, u, v = r
    it = pow(19, -1, q)
    def action(w):
        a,b = w
        j = oprod((0, root(q)), (a+b, -b), q)
        e = oprod((it, -2*it), (j[0]-a,j[1]-b), q)
        r0, r1 = oprod((x,y),w,q)
        s0, s1 = oprod((u,v),e,q)
        return ((r0+s0) % q,(r1+s1) % q)
    return (action((1,0)),action((0,1)))


def apply(A,w,q):
    return tuple((A[0][i]*w[0]+A[1][i]*w[1]) % q for i in range(2))


def line(w,q):
    a,b=w
    if a%3:
        return (1,b*pow(a,-1,q)%q)
    assert b%3
    return (a*pow(b,-1,q)%q,1)


def all_lines(q):
    return {(1,t) for t in range(q)} | {(3*t,1) for t in range(q//3)}


def verify_class_table(k, entries):
    q = 3**k
    seen = {}
    basis = {1: ((1,0),(0,3)), 2: ((3,0),(0,1))}
    for key, c, witness in entries:
        assert c in (0,1,2)
        assert tuple(key) not in seen
        if c==0:
            assert norm(witness)==q
            columns = modmat(witness,q)
        else:
            assert norm(witness)==3*q
            mat = modmat(witness,3*q)
            scaled = [apply(mat,w,3*q) for w in basis[c]]
            assert all(a%3==0 for w in scaled for a in w)
            columns = [tuple(a//3 for a in w) for w in scaled]
        u,v=columns
        assert (u[0]*v[1]-u[1]*v[0])%q==0
        primitive = next(w for w in columns if any(a%3 for a in w))
        assert line(primitive,q)==tuple(key)
        seen[tuple(key)]=LABEL[c]
    assert set(seen)==all_lines(q)
    return seen


def label_packets(data):
    omega=data["omega"]
    embedding = ORDER * Matrix(omega)
    unit = Matrix([1,0,0,0])
    for v in ORDER.columnspace():
        for w in ORDER.columnspace():
            assert all(t.is_Integer for t in INV_ORDER*bmul(v,w))
    assert (2*ORDER.T*Matrix.diag(1,19,37,703)*ORDER).det()==37**2
    assert bmul(embedding,embedding)-embedding == -107*unit
    assert data["base_transports"] == [[[1,1,107],0,[-1,0,0,0]],[[7,7,17],0,[-2,1,0,0]]]
    for (a,b,_),distance,beta in data["base_transports"]:
        assert not distance and norm(beta)==a
        ratio=INV_ORDER*bmul(conjugate(embedding)-Rational(1+b,2)*unit,ORDER*Matrix(beta))/a
        assert all(t.is_Integer for t in ratio)

    # Root A is principal. On the other root transport by bar(beta) = -1 - omega_R.
    bar_beta=(-1,-1,0,0)
    assert ORDER*Matrix(bar_beta)==conjugate(ORDER*Matrix([-2,1,0,0]))
    packets={0:[[0],[0]]}
    for k in range(1,5):
        q=3**k
        labels=verify_class_table(k,data["witnesses"][str(k)])
        s=modmat((omega[0]+2,*omega[1:]),q)
        back=modmat(bar_beta,q)
        assert modmat(omega,q)[0][1]%3
        v=(1,0)
        points=[]
        for _ in range(4*q//3):
            points.append(v)
            v=apply(s,v,q)
        assert line(v,q)==line(points[0],q)
        assert {line(w,q) for w in points}==set(labels)
        packets[k]=[[labels[line(w,q)] for w in points],
                    [labels[line(apply(back,w,q),q)] for w in points]]
    for k in range(1,5):
        previous=len(packets[k-1][0])
        for r in range(2):
            for j in range(previous):
                parent=packets[k-1][r][j]
                grandparent=0 if k==1 else packets[k-2][r][j%len(packets[k-2][r])]
                assert sum(packets[k][r][j::previous])==-3*parent-grandparent
    return packets


@cache
def phi(n):
    p=cyclotomic_poly(n,polys=True)
    return tuple(int(a) for a in reversed(p.all_coeffs()))


def vanishes(vec,n):
    rem=list(vec)
    f=phi(n)
    for i in range(len(rem)-len(f),-1,-1):
        lead=rem[i+len(f)-1]
        for j,c in enumerate(f):
            rem[i+j]-=lead*c
    return not any(rem)


def character_checks(rows,k):
    n=len(rows[0])
    zeros=[]
    tested=0
    for b,v in product(range(2),range(n)):
        if k==1 and v==0 or k>=2 and v%3==0:
            continue
        tested+=1
        coeff=[0]*n
        for j in range(n):
            coeff[(v*j)%n]+=rows[0][j]+(-1)**b*rows[1][j]
        if vanishes(coeff,n):
            zeros.append([b,v])
    return tested, zeros


def branch_orders(rows):
    n=len(rows[0])
    m=n//4
    orders=[]
    for b,t in product(range(2),range(4)):
        coeff=[[0,0] for _ in range(m)]
        for j in range(n):
            a,c=GAUSS[t*j%4]
            place=0 if m==1 else j*pow(4,-1,m)%m
            value=rows[0][j]+(-1)**b*rows[1][j]
            coeff[place][0]+=a*value
            coeff[place][1]+=c*value
        order=next((d for d in range(m) if any(
            sum(comb(j,d)*coeff[j][i] for j in range(d,m))%3 for i in range(2)
        )),None)
        orders.append(order)
    return orders


def main():
    data=json.loads(DATA.read_text())
    packets=label_packets(data)
    expected=[[[0,0],[1,0]],[[0,2],[1,2]],[[0,4],[0,8],[1,2],[1,10]],[],[]]
    table=[]
    for k in range(5):
        tested,zeros=character_checks(packets[k],k)
        assert tested==[2,6,16,48,144][k] and zeros==expected[k]
        row={"k":k,"tested":tested,"zero_labels":zeros}
        if k:
            orders=branch_orders(packets[k])
            assert sum(x is not None for x in orders)==[4,6,8,8][k-1]
            row["mod3_branch_orders"]=orders
        table.append(row)
    print(json.dumps({"result":"PERIODI_37_PASS","norm_witnesses":160,"levels":table},indent=2))


if __name__=="__main__":
    main()
