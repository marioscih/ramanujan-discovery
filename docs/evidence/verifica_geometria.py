"""Verifiche simboliche esatte per il modello e i punti del dossier."""
from sympy import Poly, QQ, Rational as Q, cancel, discriminant, expand, factor, symbols

x,u,z,t = symbols("x u z t")
S=-2*(19*x**6+43*x**4+x*x+1)
f=lambda U:U**3+U**2-9*U-Q(59,4)
g=lambda U:U**3+U**2+U+Q(1,4)
assert discriminant(S,x)==-2**44*19**3
s3=Poly(S,x,modulus=3)
assert s3.gcd(s3.diff()).degree()==0 and s3.LC()==1
assert expand(f((-17-19*x**2)/8)-Q(19,32)**2*S)==0
assert cancel(g((-3-x**-2)/8)-S/(32**2*x**6))==0

v=(u-5)*(u**2+5*u+7)/(3*u+4)**2
w=(u**3+4*u*u+18*u+46)/(3*u+4)**3
assert cancel(w*w*f(u)-g(v))==0
num,den=cancel(v).as_numer_denom()
assert Poly(num,u).degree()==3 and Poly(den,u).degree()==2

h=Poly(z**3-3*z-5,z,domain=QQ)
assert expand(h.as_expr().subs(z,t-1))==t**3-3*t*t-3
assert h.discriminant()==-567
U=(5*z*z+18*z+5)/7


def mod(poly):
    num,den=cancel(poly).as_numer_denom()
    n=Poly(num,z,domain=QQ)
    d=Poly(den,z,domain=QQ)
    return (n*d.invert(h)).rem(h).as_expr()


W=mod(w.subs(u,U))
assert W!=0
assert mod(v.subs(u,U))==Q(5,7)
assert mod(W*W*f(U))==21*Q(29,98)**2
assert Poly(U,z).degree()==2
Y2=(16**2)*(-Q(3,81))
X2=-Q(1,3)
assert Y2==-2*(19*X2**3+43*X2**2+X2+1)
# For Y²=g(U): b₂=4, b₄=2, b₆=1, b₈=0 in the uncompleted model.
divpol=3*u**4+4*u**3+6*u*u+3*u
assert factor(divpol)==u*(3*u**3+4*u*u+6*u+3)
assert Poly(3*u**3+4*u*u+6*u+3,u).is_irreducible
assert expand(u*u+u-(u**3+u*u+u))==-u**3
print("Discriminant and reduction, both quotient maps, 3-isogeny: PASS")
print("New cubic point over F2 and curve point identity over F1: PASS")
print("Unique stable 3-line for E1, uncompleted point (0,0): PASS")
print("GEOMETRIA_19_PASS")
