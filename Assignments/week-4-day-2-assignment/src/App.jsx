import Counter from "./components/Counter";
import TodoApp from "./components/TodoApp";
import SignupForm from "./components/SignupForm";

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>State Management</h1>
        <p>Enhanced Counter, Todo List, and Multi-Step Signup Form</p>
      </header>

      <main className="container">
        <section className="section">
          <h2>Enhanced Counter</h2>
          <Counter />
        </section>

        <section className="section">
          <h2>Todo List</h2>
          <TodoApp />
        </section>

        <section className="section">
          <h2>Multi-Step Signup Form</h2>
          <SignupForm />
        </section>
      </main>
    </div>
  );
}

export default App;
