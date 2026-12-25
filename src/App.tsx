import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { RequireAccount, RequireAdmin } from "./lib/auth";
import { About } from "./pages/About";
import { Accounts } from "./pages/Accounts";
import { ConfirmEmail, ResetPassword, VerifyEmail } from "./pages/AuthLinks";
import { Create } from "./pages/Create";
import { DesignEditor } from "./pages/DesignEditor";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { NotFound } from "./pages/NotFound";
import { OriginalDetail, Originals } from "./pages/Originals";
import { Print } from "./pages/Print";
import { Result } from "./pages/Result";
import { Review } from "./pages/Review";
import { Splash } from "./pages/Splash";
import { Stats } from "./pages/Stats";
import { Story } from "./pages/Story";
import { GreetingMaker } from "./pages/GreetingMaker";
import { MonogramMaker } from "./pages/MonogramMaker";
import { StoryMaker } from "./pages/StoryMaker";
import { Upload, UploadTemplate } from "./pages/Upload";

export function App() {
  return (
    <Routes>
      <Route index element={<Splash />} />
      {/* The old static site lived under /app/*.html (and /index.html); bookmarks and browser autocomplete still send people there. */}
      <Route path="app/*" element={<Navigate to="/" replace />} />
      <Route path="index.html" element={<Navigate to="/" replace />} />
      <Route element={<Layout />}>
        <Route path="feed" element={<Home />} />
        {/* Anyone can browse the templates; each template's page (/upload/<key>) and making it need an account. */}
        <Route path="upload" element={<Upload />} />
        {/* Story postcards have their own page: layout, photo (sketched on the device), story and size in one place. */}
        <Route path="upload/story" element={<StoryMaker />} />
        {/* Digital greeting cards: a ready-made design, greeting, name and font, drawn in the browser. */}
        <Route path="upload/greeting" element={<GreetingMaker />} />
        {/* Monograms: two letters, drawn merged into one by the AI. */}
        <Route path="upload/monogram" element={<MonogramMaker />} />
        <Route path="upload/:template" element={<UploadTemplate />} />
        <Route path="upload/postcard/:design" element={<DesignEditor />} />
        <Route path="create" element={<RequireAccount><Create /></RequireAccount>} />
        <Route path="sticker/:id" element={<Result />} />
        <Route path="print/:id" element={<Print />} />
        <Route path="login" element={<Login />} />
        <Route path="verify-email" element={<VerifyEmail />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="confirm-email" element={<ConfirmEmail />} />
        {/* Originals: prints of artists' finished artworks, framed or not. No AI here. */}
        <Route path="originals" element={<Originals />} />
        <Route path="originals/:id" element={<OriginalDetail />} />
        <Route path="story" element={<Story />} />
        <Route path="about" element={<About />} />
        <Route path="review" element={<RequireAdmin><Review /></RequireAdmin>} />
        <Route path="accounts" element={<RequireAdmin><Accounts /></RequireAdmin>} />
        <Route path="stats" element={<RequireAdmin><Stats /></RequireAdmin>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
