import { useEffect, useState } from "react";

const initialRegisterState = {
  name: "",
  email: "",
  password: "",
};

const initialLoginState = {
  email: "",
  password: "",
};

export function AuthForm({ mode, onSubmit, pending }) {
  const [form, setForm] = useState(mode === "register" ? initialRegisterState : initialLoginState);

  useEffect(() => {
    setForm(mode === "register" ? initialRegisterState : initialLoginState);
  }, [mode]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit(form);
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div>
        <p className="eyebrow">{mode === "register" ? "Create account" : "Welcome back"}</p>
        <h2>{mode === "register" ? "Register a new user" : "Login to continue"}</h2>
      </div>

      {mode === "register" ? (
        <label>
          Full name
          <input
            name="name"
            type="text"
            placeholder="Aman Verma"
            value={form.name ?? ""}
            onChange={handleChange}
            required
          />
        </label>
      ) : null}

      <label>
        Email
        <input
          name="email"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Password
        <input
          name="password"
          type="password"
          placeholder="Minimum 8 characters"
          value={form.password}
          onChange={handleChange}
          required
        />
      </label>

      <button className="primary-button" disabled={pending} type="submit">
        {pending ? "Please wait..." : mode === "register" ? "Create account" : "Login"}
      </button>
    </form>
  );
}
