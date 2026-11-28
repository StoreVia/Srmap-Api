"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useStudentData } from "@/context/StudentContext";
import { CachedDataPrompt } from "@/components/utils/CachedDataPrompt";

export default function LoadingPage() {
  const { theme } = useTheme();
  const { logout } = useAuth();
  const { loadCachedDataPrompt, useCachedData } = useStudentData();
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLogout(true);
    }, 15000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center transition-colors duration-200 ${theme === "dark" ? "bg-gray-900" : "bg-white"}`}
    >
      <div className="text-center">
        <div className="mb-6 flex justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="150 70 730 870"
            width="128"
            height="152"
            role="img"
            aria-label="Loading"
          >
            <defs>
              <mask
                id="sweep"
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="1024"
                height="1024"
              >
                <circle
                  cx="512"
                  cy="506"
                  r="300"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="600"
                  transform="rotate(-90 512 506)"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset="100"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    values="100;0;0;-100"
                    keyTimes="0;0.55;0.75;1"
                    dur="2.6s"
                    repeatCount="indefinite"
                    calcMode="spline"
                    keySplines="0.45 0 0.2 1;0 0 1 1;0.6 0 0.4 1"
                  />
                </circle>
              </mask>
            </defs>
            <path
              fill="#ffffff"
              fillOpacity="0.12"
              fillRule="evenodd"
              d="M510.5,106.0 189.8,304.5 189.5,703.5 515.5,908.5 610.5,846.5 834.8,704.5 835.0,304.5 831.5,300.5 795.2,279.8 516.0,107.2ZM267.0,688.0 341.5,633.5 376.0,667.8 417.0,713.2 532.0,831.5 533.2,834.8 513.5,847.0 267.2,689.8ZM395.8,531.5 429.2,531.8 509.5,608.8 527.5,592.0 585.5,531.2 627.8,531.0 628.5,532.2 573.0,591.5 572.5,665.5 521.8,666.0 494.5,634.2ZM786.8,510.0 786.8,665.5 653.5,666.0 653.0,664.8 664.0,654.2 716.2,595.2ZM508.8,467.0 547.0,509.0 542.8,515.8 510.0,551.2 495.0,537.5 469.8,510.2ZM239.5,561.0 275.5,522.5 325.8,464.5 409.5,374.5 409.8,412.2 336.2,492.0 323.5,508.0 321.8,512.2 469.8,669.2 503.2,707.0 734.8,708.8 714.0,720.5 569.5,811.8 436.5,669.2 346.5,577.0 342.8,577.0 240.0,654.0ZM378.5,345.2 379.0,346.5 362.0,366.5 334.0,395.2 239.8,499.0 239.5,346.0ZM395.8,489.0 450.8,428.2 451.0,345.2 492.2,344.5 498.8,348.0 524.8,374.0 633.0,489.5 586.5,490.0 509.5,405.2 454.8,465.5 431.0,489.5ZM295.2,298.8 449.0,204.5 584.2,344.8 640.8,401.0 674.0,430.0 692.8,419.2 786.2,357.8 787.0,445.5 755.5,481.2 697.0,553.5 614.2,644.2 614.0,607.2 704.8,506.2 676.0,473.8 512.5,300.5 295.0,300.5ZM487.0,181.2 513.2,166.0 612.2,228.5 692.5,277.0 762.5,322.2 695.0,366.2 679.5,378.0 677.2,377.8 538.5,236.2Z"
            />
            <path
              fill="#ffffff"
              fillRule="evenodd"
              mask="url(#sweep)"
              d="M510.5,106.0 189.8,304.5 189.5,703.5 515.5,908.5 610.5,846.5 834.8,704.5 835.0,304.5 831.5,300.5 795.2,279.8 516.0,107.2ZM267.0,688.0 341.5,633.5 376.0,667.8 417.0,713.2 532.0,831.5 533.2,834.8 513.5,847.0 267.2,689.8ZM395.8,531.5 429.2,531.8 509.5,608.8 527.5,592.0 585.5,531.2 627.8,531.0 628.5,532.2 573.0,591.5 572.5,665.5 521.8,666.0 494.5,634.2ZM786.8,510.0 786.8,665.5 653.5,666.0 653.0,664.8 664.0,654.2 716.2,595.2ZM508.8,467.0 547.0,509.0 542.8,515.8 510.0,551.2 495.0,537.5 469.8,510.2ZM239.5,561.0 275.5,522.5 325.8,464.5 409.5,374.5 409.8,412.2 336.2,492.0 323.5,508.0 321.8,512.2 469.8,669.2 503.2,707.0 734.8,708.8 714.0,720.5 569.5,811.8 436.5,669.2 346.5,577.0 342.8,577.0 240.0,654.0ZM378.5,345.2 379.0,346.5 362.0,366.5 334.0,395.2 239.8,499.0 239.5,346.0ZM395.8,489.0 450.8,428.2 451.0,345.2 492.2,344.5 498.8,348.0 524.8,374.0 633.0,489.5 586.5,490.0 509.5,405.2 454.8,465.5 431.0,489.5ZM295.2,298.8 449.0,204.5 584.2,344.8 640.8,401.0 674.0,430.0 692.8,419.2 786.2,357.8 787.0,445.5 755.5,481.2 697.0,553.5 614.2,644.2 614.0,607.2 704.8,506.2 676.0,473.8 512.5,300.5 295.0,300.5ZM487.0,181.2 513.2,166.0 612.2,228.5 692.5,277.0 762.5,322.2 695.0,366.2 679.5,378.0 677.2,377.8 538.5,236.2Z"
            />
          </svg>
        </div>
        <h2
          className={`text-2xl font-semibold mb-2 ${theme === "dark" ? "text-white" : "text-gray-900"}`}
        >
          Loading...
        </h2>
        <p
          className={`text-lg ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}
        >
          Fetching Data From Portal
        </p>
        {showLogout && (
          <div className="mt-6">
            <Button variant="destructive" onClick={() => logout()}>
              Logout
            </Button>
          </div>
        )}
      </div>

      <CachedDataPrompt
        open={loadCachedDataPrompt}
        onConfirm={useCachedData}
        onCancel={() => logout()}
        cancelText="Logout"
      />
    </div>
  );
}