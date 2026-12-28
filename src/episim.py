import argparse
import csv
import json
from pathlib import Path


def deriv(state, beta, sigma, gamma, omega, n_pop):
    s, e, i, r = state
    beta_eff = beta / omega
    inf = beta_eff * s * i / n_pop
    ds = -inf
    de = inf - sigma * e
    di = sigma * e - gamma * i
    dr = gamma * i
    return ds, de, di, dr


def step_rk4(state, dt, beta, sigma, gamma, omega, n_pop):
    k1 = deriv(state, beta, sigma, gamma, omega, n_pop)
    s2 = [state[j] + 0.5 * dt * k1[j] for j in range(4)]
    k2 = deriv(s2, beta, sigma, gamma, omega, n_pop)
    s3 = [state[j] + 0.5 * dt * k2[j] for j in range(4)]
    k3 = deriv(s3, beta, sigma, gamma, omega, n_pop)
    s4 = [state[j] + dt * k3[j] for j in range(4)]
    k4 = deriv(s4, beta, sigma, gamma, omega, n_pop)
    return [
        max(0.0, state[j] + (dt / 6.0) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]))
        for j in range(4)
    ]


def simulate(cfg):
    init = cfg["initial"]
    state = [float(init["S"]), float(init["E"]), float(init["I"]), float(init["R"])]
    n_pop = float(cfg.get("population", sum(state)))
    p = cfg["params"]
    beta = float(p["beta"])
    sigma = float(p["sigma"])
    gamma = float(p["gamma"])
    omega = float(p.get("omega", 1.0))
    horizon = float(cfg["horizon_days"])
    dt = float(cfg["dt"])

    rows = []
    t = 0.0
    steps = int(round(horizon / dt))
    for k in range(steps + 1):
        rows.append({
            "day": round(t, 4),
            "S": round(state[0], 2),
            "E": round(state[1], 2),
            "I": round(state[2], 2),
            "R": round(state[3], 2),
        })
        if k < steps:
            state = step_rk4(state, dt, beta, sigma, gamma, omega, n_pop)
            t += dt
    return rows


def main():
    parser = argparse.ArgumentParser(description="EpiSim 1.8Omega SEIR simulator")
    parser.add_argument("--config", required=True, help="Path to JSON config")
    parser.add_argument("--out", default="results.csv", help="Output CSV path")
    args = parser.parse_args()

    cfg = json.loads(Path(args.config).read_text(encoding="utf-8"))
    rows = simulate(cfg)
    out_path = Path(args.out)
    with out_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["day", "S", "E", "I", "R"])
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} rows to {out_path}")


if __name__ == "__main__":
    main()
