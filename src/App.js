import React, { useState } from "react";
import "./App.css";
import ChatInterface from "./components/ChatInterface";
import FileUpload from "./components/FileUpload";
import PricingPlans from "./components/PricingPlans";
import PaymentInterface from "./components/PaymentInterface";
import LoginInterface from "./components/LoginInterface";
import SignupInterface from "./components/SignupInterface";
import ForgotPasswordInterface from "./components/ForgotPasswordInterface";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";

const stripePromise = loadStripe(
  "pk_test_51RwMz05JNHcvuz94sjCN54asKUd4bCLag0loJmElJLyWJwwmgUFlr9J3llxb5GtXV97C3O7sCXty8Tc4M0s3iVi400KRiZl9GM"
);

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [userPlan, setUserPlan] = useState("free");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handlePlanSelect = (plan) => {
    if (plan.name === "Free") {
      setUserPlan("free");
      setCurrentPage("chat");
    } else {
      setSelectedPlan(plan);
      setCurrentPage("payment");
    }
  };

  const handlePaymentSuccess = (plan) => {
    setUserPlan(plan.name.toLowerCase());
    setCurrentPage("chat");
  };

  const handleLogin = (loginData) => {
    setIsLoggedIn(true);
    setCurrentPage("home");
  };

  const handleSignup = (signupData) => {
    setIsLoggedIn(true);
    setCurrentPage("home");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentPage("home");
  };

  const renderPage = () => {
    switch (currentPage) {
      case "login":
        return (
          <LoginInterface
            onLogin={handleLogin}
            onSwitchToSignup={() => setCurrentPage("signup")}
            onSwitchToForgotPassword={() => setCurrentPage("forgot-password")}
            onBack={() => setCurrentPage("home")}
          />
        );
      case "signup":
        return (
          <SignupInterface
            onSignup={handleSignup}
            onSwitchToLogin={() => setCurrentPage("login")}
            onBack={() => setCurrentPage("home")}
          />
        );
      case "forgot-password":
        return (
          <ForgotPasswordInterface
            onResetPassword={() => console.log("Password reset requested")}
            onSwitchToLogin={() => setCurrentPage("login")}
          />
        );
      case "chat":
        return (
          <ChatInterface
            userPlan={userPlan}
            onUpgradeClick={() => setCurrentPage("pricing")}
          />
        );
      case "upload":
        return (
          <FileUpload
            userPlan={userPlan}
            onUpgradeClick={() => setCurrentPage("pricing")}
          />
        );
      case "pricing":
        return <PricingPlans onPlanSelect={handlePlanSelect} />;
      case "payment":
        return (
          <Elements stripe={stripePromise}>
            <PaymentInterface
              selectedPlan={selectedPlan}
              onPaymentSuccess={handlePaymentSuccess}
              onBackToPricing={() => setCurrentPage("pricing")}
            />
          </Elements>
        );
      default:
        return (
          <div className="min-h-screen bg-white">
            <div className="max-w-4xl mx-auto px-6 py-16">
              <div className="text-center mb-12">
                <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
                  Estimate smarter.
                  <br />
                  Build faster.
                </h1>
                <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                  MOE is an intelligent assistant for the millwork industry. Ask
                  questions, upload shop files, and get fast, structured answers
                  — from takeoffs to hardware and finishes.
                </p>
              </div>

              <div className="flex justify-center gap-6 mb-12">
                <button
                  onClick={() => setCurrentPage("chat")}
                  className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors duration-200 shadow-lg"
                >
                  Start chatting
                </button>
                <button
                  onClick={() => setCurrentPage("pricing")}
                  className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg border-2 border-blue-600 hover:bg-blue-600 hover:text-white transition-colors duration-200 shadow-lg"
                >
                  See pricing
                </button>
              </div>

              <div className="flex justify-center gap-8 mb-16">
                <div className="text-center">
                  <div className="text-sm font-semibold text-gray-500 mb-2">
                    Free
                  </div>
                  <div className="text-lg font-bold text-blue-600">
                    5 queries/day
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-semibold text-gray-500 mb-2">
                    Pro
                  </div>
                  <div className="text-lg font-bold text-blue-600">
                    uploads + exports
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-300 my-12"></div>

              <div className="max-w-3xl mx-auto">
                <h3 className="text-2xl font-bold text-blue-600 mb-8 text-center">
                  Preview
                </h3>

                <div className="bg-gray-100 rounded-lg p-6 shadow-lg border border-gray-300">
                  <div className="mb-6">
                    <div className="text-sm font-semibold text-blue-600 mb-2">
                      User
                    </div>
                    <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                      <p className="text-gray-700 italic">
                        "What's the hardware schedule for cabinets in Area C?"
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-blue-600 mb-2">
                      MOE
                    </div>
                    <div className="bg-white rounded-lg p-4 border-2 border-blue-200 shadow-sm">
                      <p className="text-gray-700">
                        "Area C uses Blum 110° hinges, Richelieu pulls 1555,
                        soft-close sliders on all drawers. Download CSV for
                        takeoff."
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <footer className="border-t border-gray-200 mt-20">
              <div className="max-w-4xl mx-auto px-6 py-8">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">© 2025 MOE</span>
                  <a href="/terms" className="text-gray-600 hover:text-blue-600">
                    Terms
                  </a>
                </div>
              </div>
            </footer>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white">
     
      <nav className="border-b border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-center h-16">
            
            <div className="flex items-center">
              <div className="text-2xl font-bold text-blue-600">MOE</div> 
              <div className="ml-2 text-sm text-gray-500">
                Millwork Optimized Estimating
              </div>
            </div>

           
            <div className="hidden md:flex items-center space-x-4">
              <button
                onClick={() => setCurrentPage("home")}
                className={`font-medium px-4 py-2 rounded-lg border border-gray-300 transition-colors duration-200 ${
                  currentPage === "home"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "text-gray-600 hover:bg-blue-600 hover:text-white hover:border-blue-600"
                }`}
              >
                Home
              </button>
              <button
                onClick={() => setCurrentPage("chat")}
                className={`font-medium px-4 py-2 rounded-lg border border-gray-300 transition-colors duration-200 ${
                  currentPage === "chat"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "text-gray-600 hover:bg-blue-600 hover:text-white hover:border-blue-600"
                }`}
              >
                Chat
              </button>
              <button
                onClick={() => setCurrentPage("upload")}
                className={`font-medium px-4 py-2 rounded-lg border border-gray-300 transition-colors duration-200 ${
                  currentPage === "upload"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "text-gray-600 hover:bg-blue-600 hover:text-white hover:border-blue-600"
                }`}
              >
                Upload
              </button>
              <button
                onClick={() => setCurrentPage("pricing")}
                className={`font-medium px-4 py-2 rounded-lg border border-gray-300 transition-colors duration-200 ${
                  currentPage === "pricing"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "text-gray-600 hover:bg-blue-600 hover:text-white hover:border-blue-600"
                }`}
              >
                Pricing
              </button>
            </div>

           
            <div>
              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-blue-600 font-medium px-4 py-2 rounded-lg border border-gray-300 hover:border-blue-600 hover:bg-blue-600 hover:text-white transition-colors duration-200"
                >
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => setCurrentPage("login")}
                  className="text-gray-500 hover:text-blue-600 font-medium px-4 py-2 rounded-lg border border-gray-300 hover:border-blue-600 hover:bg-blue-600 hover:text-white transition-colors duration-200"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {renderPage()}
    </div>
  );
}

export default App;
