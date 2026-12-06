import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Splash } from "./components/Splash";
import { Create } from "./pages/Create";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { NotFound } from "./pages/NotFound";
import { Print } from "./pages/Print";
import { Result } from "./pages/Result";
import { Story } from "./pages/Story";
import { Upload } from "./pages/Upload";

export function App() {
  return (
    <>
      <Splash />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="upload" element={<Upload />} />
          <Route path="create" element={<Create />} />
          <Route path="sticker/:id" element={<Result />} />
          <Route path="print/:id" element={<Print />} />
          <Route path="login" element={<Login />} />
          <Route path="story" element={<Story />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
