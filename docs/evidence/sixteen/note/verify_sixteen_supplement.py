"""Exact finite checks for the SIXTEEN supplementary note (Python 3, SymPy)."""

from itertools import product
from math import isqrt

from sympy import Matrix, Rational, diag, expand, sqrt, symbols


def require(condition, label):
    if not condition:
        raise ValueError(label)


def quaternion_product(left, right):
    a, b, c, d = left
    e, f, g, h = right
    return Matrix([
        a*e - 19*b*f - 37*c*g - 703*d*h,
        a*f + b*e + 37*(c*h - d*g),
        a*g + c*e - 19*(b*h - d*f),
        a*h + d*e + b*g - c*f,
    ])


def check_order_and_classes():
    one, i, j, ij = (Matrix.eye(4)[:, n] for n in range(4))
    omega = (one + i) / 2
    e = quaternion_product(-i / 19, j - one)
    omega_e = quaternion_product(omega, e)
    basis = (one, omega, e, omega_e)
    coordinates = Matrix.hstack(*basis)
    to_order = coordinates.inv()
    require(all(
        all(c.is_Integer for c in to_order * quaternion_product(left, right))
        for left, right in product(basis, repeat=2)
    ), "order multiplication")
    trace_form = 2 * coordinates.T * diag(1, 19, 37, 703) * coordinates
    require(trace_form.det() == 37**2, "reduced discriminant")
    capital_omega = -2*one + 3*omega + 4*e - 2*omega_e
    require(quaternion_product(capital_omega, capital_omega) ==
            capital_omega - 107*one, "quadratic embedding")

    x, y, u, v = symbols("x y u v")
    vector = Matrix([x, y, u, v])
    norm = (vector.T * trace_form * vector)[0] / 2
    squares = (19*(2*x+y-v)**2 + (19*y+2*u+v)**2
               + 148*(u*u+u*v+5*v*v))
    require(expand(76*norm - squares) == 0, "positive norm identity")
    # The last summand bounds v, then u. The middle square bounds y.
    require(148*Rational(19, 4) > 76*3, "v must be zero")
    u_bound = isqrt(76*3 // 148)
    require(isqrt(76*3) + 2*u_bound < 19, "y must be zero")
    solutions = {(a, b) for a, b in product(
        range(-isqrt(3), isqrt(3) + 1), range(-u_bound, u_bound + 1)
    ) if a*a+2*b*b == 3}
    require(solutions == set(product((-1, 1), repeat=2)), "norm-three exhaustion")

    def mult_mod3(left, right):
        a, b = left
        c, d = right
        return ((a*c-5*b*d) % 3, (a*d+b*c+b*d) % 3)

    def e_mod3(w):
        a, b = w
        jw = mult_mod3((0, 1), ((a+b) % 3, -b % 3))
        return mult_mod3((1, 1), ((jw[0]-a) % 3, (jw[1]-b) % 3))

    require(e_mod3((1, 0)) == (0, 1) and e_mod3((0, 1)) == (1, 0),
            "local action of e")
    e_one = e_mod3((1, 0))
    omega_e_one = mult_mod3((0, 1), e_one)
    embedding_one = tuple(
        (-2*a + 3*b + 4*c - 2*d) % 3
        for a, b, c, d in zip((1, 0), (0, 1), e_one, omega_e_one)
    )
    require(embedding_one == (2, 2), "integral change of local basis")
    beta = -2*one + omega
    require((beta.T * diag(1, 19, 37, 703) * beta)[0] == 7, "norm-seven transport")
    conjugate_omega = one - capital_omega
    target = to_order * quaternion_product(conjugate_omega - 4*one, beta) / 7
    require(all(coefficient.is_Integer for coefficient in target), "norm-seven ideal inclusion")
    principal_lines = {(1, b * pow(a, -1, 3) % 3) for a, b in solutions}
    require(principal_lines == {(1, 1), (1, 2)}, "principal image lines")
    require({(1, 0), (1, 1), (1, 2), (0, 1)} - principal_lines ==
            {(1, 0), (0, 1)}, "complementary lines")

    brandt = Matrix([[2, 1, 1], [1, 0, 3], [1, 3, 0]])
    eigenvector = Matrix([0, -1, 1])
    require(list(brandt.diagonal()).count(2) == 1 and
            list(brandt.row(0)) == [2, 1, 1], "Brandt class identification")
    require(brandt * eigenvector == -3 * eigenvector and
            brandt.eigenvals()[-3] == 1, "Hecke eigenline")
    print(f"trace determinant={trace_form.det()}, norm-three solutions={sorted(solutions)}")
    print(f"principal lines={sorted(principal_lines)}, eigenvalue=-3, norm of eigenline vector=2")


def check_elliptic_models_and_prime():
    x, y, s = symbols("x y s")
    X, Y = 4*x, 8*y+4
    require(expand(Y**2-X**3+16*X-16 - 64*(y*y+y-x**3+x)) == 0,
            "37a1 substitution")
    require(expand(X/4-x) == 0 and expand((Y-4)/8-y) == 0, "rational inverse")
    require(expand(
        (s**3*y)**2-(s**2*x)**3+16*s**4*(s**2*x)-16*s**6
        - s**6*(y*y-x**3+16*x-16)
    ) == 0, "quadratic twist substitution")
    require(all(sqrt(Rational(d2, -427*d1)).is_Rational for d1, d2 in
                [(1, -427), (-7, 61), (-3, 1281), (21, -183)]), "twist pairs")
    count = 1 + sum((b*b+b-a**3+a) % 3 == 0 for a, b in product(range(3), repeat=2))
    a3 = 4-count
    m2 = (Rational(a3*a3, 4) - 1) / 3
    require((a3, m2, 1-m2) == (-3, Rational(5, 12), Rational(7, 12)),
            "3-adic spherical coefficient")
    print(f"#E(F_3)={count}, a_3={a3}, M_2={m2}, 1-M_2={1-m2}")


if __name__ == "__main__":
    check_order_and_classes()
    check_elliptic_models_and_prime()
    print("SIXTEEN_SUPPLEMENT_PASS")
