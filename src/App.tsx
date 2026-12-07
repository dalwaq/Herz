import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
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
        <Route path="upload" element={<Upload />} />
        <Route path="create" element={<Create />} />
        <Route path="sticker/:id" element={<Result />} />
        <Route path="print/:id" element={<Print />} />
        <Route path="login" element={<Login />} />
        <Route path="story" element={<Story />} />
        <Route path="review" element={<Review />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
