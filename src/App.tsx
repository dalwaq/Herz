import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { RequireAccount, RequireAdmin } from "./lib/auth";
import { About } from "./pages/About";
import { Paid } from "./pages/Paid";
import { Accounts } from "./pages/Accounts";
import { ConfirmEmail, ResetPassword, VerifyEmail } from "./pages/AuthLinks";
import { Create } from "./pages/Create";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { NotFound } from "./pages/NotFound";
import { Print } from "./pages/Print";
import { Result } from "./pages/Result";
import { Review } from "./pages/Review";
import { Splash } from "./pages/Splash";
import { Story } from "./pages/Story";
import { Upload } from "./pages/Upload";

export function App() {
  return (
    <Routes>
      <Route index element={<Splash />} />
      <Route element={<Layout />}>
        <Route path="feed" element={<Home />} />
        {/* Anyone can browse Create and pick a photo; making it (/create) needs an account. */}
        <Route path="upload" element={<Upload />} />
        <Route path="create" element={<RequireAccount><Create /></RequireAccount>} />
        <Route path="sticker/:id" element={<Result />} />
        <Route path="print/:id" element={<Print />} />
        <Route path="login" element={<Login />} />
        <Route path="verify-email" element={<VerifyEmail />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="confirm-email" element={<ConfirmEmail />} />
        <Route path="story" element={<Story />} />
        <Route path="about" element={<About />} />
        {/* Upay sends people back here after paying for lollipops or a print order. */}
        <Route path="paid" element={<Paid />} />
        <Route path="review" element={<RequireAdmin><Review /></RequireAdmin>} />
        <Route path="accounts" element={<RequireAdmin><Accounts /></RequireAdmin>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
