import { Navbar } from "@/components/Navbar";
import { useEffect } from "react";

export default function Profile() {
  useEffect(() => {
    document.title = "Profile - AlphaEdge";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 px-4 text-center">
        <h1 className="text-4xl font-bold text-foreground">Profile Page</h1>
        <p className="text-muted-foreground mt-2">Coming soon</p>
      </div>
    </div>
  );
}
