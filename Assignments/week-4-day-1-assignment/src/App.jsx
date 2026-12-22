import NavBar from "./components/NavBar";
import ProfileCard from "./components/ProfileCard";
import StarRating from "./components/StarRating";
import PriceTag from "./components/PriceTag";
import AlertBox from "./components/AlertBox";
import ProductCard from "./components/ProductCard";
import TeamPage from "./components/TeamPage";

const navLinks = [
  { label: "Components", href: "#task-1" },
  { label: "Products", href: "#task-2" },
  { label: "Team", href: "#task-3" },
  { label: "Bonus", href: "#bonus" },
];

const products = [
  {
    name: "Maasai Beaded Laptop Sleeve",
    price: 4500,
    rating: 5,
    inStock: true,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop",
  },
  {
    name: "Kenyan AA Coffee Beans (500g)",
    price: 1800,
    rating: 4,
    inStock: true,
    image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop",
  },
  {
    name: "Wireless Mechanical Keyboard",
    price: 8500,
    rating: 5,
    inStock: false,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop",
  },
  {
    name: "Noise-Cancelling Headphones",
    price: 12000,
    rating: 4,
    inStock: false,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
  },
];

const team = [
  {
    name: "Amina Wanjiku",
    role: "Lead Developer",
    avatar: "https://i.pravatar.cc/150?img=1",
    bio: "Full-stack engineer with 5 years of experience building scalable web apps.",
  },
  {
    name: "Brian Ochieng",
    role: "UI Designer",
    avatar: "https://i.pravatar.cc/150?img=2",
    bio: "Passionate about clean, accessible design systems and user research.",
  },
  {
    name: "Faith Muthoni",
    role: "Backend Engineer",
    avatar: "https://i.pravatar.cc/150?img=5",
    bio: "Specializes in Node.js APIs, PostgreSQL, and M-Pesa Daraja integrations.",
  },
  {
    name: "Dennis Kiprop",
    role: "DevOps Engineer",
    avatar: "https://i.pravatar.cc/150?img=8",
    bio: "Keeps CI/CD pipelines, Docker containers, and cloud deployments running smoothly.",
  },
  {
    name: "Mercy Akinyi",
    role: "Product Manager",
    avatar: "https://i.pravatar.cc/150?img=9",
    bio: "Bridges customer needs and engineering execution across East Africa.",
  },
  {
    name: "Kelvin Mutua",
    role: "QA Engineer",
    avatar: "https://i.pravatar.cc/150?img=11",
    bio: "Ensures every release is thoroughly tested with automated and manual suites.",
  },
];

function App() {
  return (
    <div className="app">
      <NavBar brand="Mctaba React" links={navLinks} />

      <main className="container">
        {/* Task 1: Five Components */}
        <section id="task-1" className="section">
          <h2>Task 1: Reusable Components &amp; Props</h2>
          <div className="task1-grid">
            <ProfileCard
              name="Amina Wanjiku"
              title="Senior Frontend Developer"
              avatar="https://i.pravatar.cc/150?img=1"
              location="Nairobi, Kenya"
            />

            <div className="demo-card">
              <h3>StarRating</h3>
              <p>3 out of 5:</p>
              <StarRating rating={3} />
              <p>5 out of 5:</p>
              <StarRating rating={5} />
            </div>

            <div className="demo-card">
              <h3>PriceTag</h3>
              <PriceTag price={2000} discount={25} />
              <PriceTag price={4500} />
            </div>
          </div>

          <div className="alerts-stack">
            <AlertBox type="success" message="Payment confirmed via M-Pesa!">
              <small>Receipt #MP928174 — KES 1,500</small>
            </AlertBox>
            <AlertBox type="warning" message="Your session will expire in 5 minutes." />
            <AlertBox type="error" message="Failed to connect to the server. Please retry." />
          </div>
        </section>

        {/* Task 2: ProductCard */}
        <section id="task-2" className="section">
          <h2>Task 2: Product Cards (Conditional Rendering)</h2>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.name} {...product} />
            ))}
          </div>
        </section>

        {/* Task 3: Team Roster */}
        <section id="task-3" className="section">
          <TeamPage members={team} />
        </section>

        {/* Bonus: Interactive StarRating */}
        <section id="bonus" className="section demo-card">
          <h2>Bonus: Interactive StarRating (Hover &amp; Click)</h2>
          <p>Hover to preview, click to set your rating:</p>
          <StarRating initialRating={3} interactive={true} />
        </section>
      </main>
    </div>
  );
}

export default App;
