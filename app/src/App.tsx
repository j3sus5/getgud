/* Routes, in flow order. HashRouter so the static build works on GitHub Pages. */
import { useEffect, type ReactNode } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { StoreProvider, useNextStep, useStore } from "@/lib/store";
import { part1Done, part2Done } from "@/lib/answers";
import Landing from "@/pages/Landing";
import { Signup, Welcome } from "@/pages/Signup";
import { Career, Personal } from "@/pages/Questionnaire";
import Matches from "@/pages/Matches";
import Provider from "@/pages/Provider";
import Book from "@/pages/Book";
import { AllSet, Confirmed } from "@/pages/Done";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

/** Sends people back to the step they skipped. */
function Need({ account, answers, children }: { account?: boolean; answers?: boolean; children: ReactNode }) {
  const s = useStore();
  if (account && !s.account) return <Navigate to="/signup" replace />;
  if (answers && !part1Done(s.answers)) return <Navigate to="/q/personal" replace />;
  if (answers && !part2Done(s.answers)) return <Navigate to="/q/career" replace />;
  return <>{children}</>;
}

/** Already signed up? Skip the sign-up form and continue where you left off. */
function SignupGate() {
  const { account } = useStore();
  const next = useNextStep();
  return account ? <Navigate to={next === "/q/personal" ? "/welcome" : next} replace /> : <Signup />;
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <ScrollTop />
        <Routes>
          <Route path="/" element={<Landing />} />                                                     {/* 1 */}
          <Route path="/signup" element={<SignupGate />} />                                                {/* 2 */}
          <Route path="/welcome" element={<Need account><Welcome /></Need>} />                         {/* 3 */}
          <Route path="/q/personal" element={<Need account><Personal /></Need>} />                     {/* 4 */}
          <Route path="/q/career" element={<Need account><Career /></Need>} />                         {/* 5 */}
          <Route path="/matches" element={<Need account answers><Matches /></Need>} />                 {/* 6 */}
          <Route path="/provider/:id" element={<Need account answers><Provider /></Need>} />           {/* 7 */}
          <Route path="/book/:id" element={<Need account answers><Book /></Need>} />                   {/* 8–9 */}
          <Route path="/confirmed/:id" element={<Need account><Confirmed /></Need>} />                 {/* 10 */}
          <Route path="/all-set/:id" element={<Need account><AllSet /></Need>} />                      {/* 11 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
}
