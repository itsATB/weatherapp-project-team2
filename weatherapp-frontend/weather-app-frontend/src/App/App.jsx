import { Route, Routes, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "../user/Login";
import ResetEmailLink from "../user/ResetEmailLink";
import ResetPassword from "../user/ResetPassword";
import Signup from "../user/Signup";
import VerifyEmail from "../user/VerifyEmail";

const App = () => (
  <>
    <Toaster position="top-right" />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/reset/:verificationCode" element={<ResetPassword />} />
      <Route path="/resetEmailLink" element={<ResetEmailLink />} />
      <Route path="/verify/:verificationCode" element={<VerifyEmail />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </>
);

export default App;
