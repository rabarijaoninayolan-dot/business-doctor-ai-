export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#0B1220",
      color: "white",
      padding: "40px 20px",
      fontFamily: "Arial"
    }}>
      <h1 style={{color: "#60A5FA"}}>
        BUSINESS DOCTOR AI
      </h1>

      <h2>Your Business. Our Intelligence.</h2>

      <p>
        Detect business problems.
        Discover intelligent solutions.
        Grow your business worldwide.
      </p>

      <button style={{
        background: "#2563EB",
        color: "white",
        padding: "15px 25px",
        border: "none",
        borderRadius: "8px"
      }}>
        Start Business Diagnosis
      </button>
    </main>
  );
}
