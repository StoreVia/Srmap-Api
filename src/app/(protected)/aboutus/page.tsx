"use client";
import Image from "next/image";
import API from "@/lib/api/axiosClient";
import { useEffect, useRef, useState } from "react";
import { Home } from "lucide-react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import AzamImg from "../../../../public/devs/Azam.jpeg";
import LuckyImg from "../../../../public/devs/Lucky.jpeg";
import SuryaImg from "../../../../public/devs/Surya.jpeg";
import BrahmendraImg from "../../../../public/devs/Brahmendra.jpeg";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const AboutUs = () => {
  const [hoveredMember, setHoveredMember] = useState<number | null>(null);
  const { isAuthenticated, activeAccountId } = useAuth();
  const router = useRouter();

  const visitedAccount = useRef<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      visitedAccount.current = null;
      return;
    }
    if (visitedAccount.current === activeAccountId) return;
    visitedAccount.current = activeAccountId;
    void API.post("/aboutus", { type: "visit" }).catch(() => {});
  }, [isAuthenticated, activeAccountId]);

  function openProfile(member: typeof teamMembers[number], platform: keyof typeof member.social) {
    window.open(member.social[platform], "_blank", "noopener,noreferrer");
    if (isAuthenticated) {
      void API.post("/aboutus", { type: "click", member: member.handle }).catch(() => {});
    }
  }

  const teamMembers = [
    {
      id: 1,
      handle: "brahmendra",
      name: "N.D Brahmendra",
      role: "Creator",
      bio: "Frontend & Backend Development.",
      avatarImage: BrahmendraImg,
      social: {
        github: "https://github.com/StoreVia",
        instagram: "https://www.instagram.com/mrpan.js/",
        linkedin: "https://www.linkedin.com/in/brahmendra01/",
      },
    },
    {
      id: 2,
      handle: "azam",
      name: "Mohammad Azam",
      role: "Creator",
      bio: "Development.",
      avatarImage: AzamImg,
      social: {
        github: "https://github.com/mikeyy143",
        instagram: "https://www.instagram.com/fkc_0011/",
        linkedin: "https://www.linkedin.com/in/MikeyAzam/",
      },
    },
    {
      id: 3,
      handle: "lucky",
      name: "G. Lucky Abhinay",
      role: "Team",
      bio: "Frontend Development.",
      avatarImage: LuckyImg,
      social: {
        github: "https://github.com/Luckyabhinay",
        instagram: "https://www.instagram.com/lucky_abhinay_/",
        linkedin: "https://www.linkedin.com/in/lucky-guntur-138813323/",
      },
    },
    {
      id: 4,
      handle: "surya",
      name: "L. Surya Teja",
      role: "Team",
      bio: "Frontend Development.",
      avatarImage: SuryaImg,
      social: {
        github: "https://github.com/suryatejalakkimsetty123",
        instagram: "https://www.instagram.com/suryatej_2k7/",
        linkedin: "https://www.linkedin.com/in/surya-teja-lakkimsetty-251a5833a",
      },
    },
  ];

  return (
    <div className={isAuthenticated ? "w-full" : "container mx-auto px-4 py-8"}>
      {!isAuthenticated && (
        <Button
          variant="outline"
          size="sm"
          className="w-full sm:w-max flex items-center gap-2"
          onClick={() => router.push("/")}
        >
          <Home className="h-4 w-4" />
          Home
        </Button>
      )}

      {isAuthenticated && (
        <p className="mb-4 text-sm text-muted-foreground">
          We use a hashed account identifier to count unique visits and social link clicks per team member.
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        {teamMembers.map((member) => (
          <Card
            key={member.id}
            className={`transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${hoveredMember === member.id ? "ring-2 ring-blue-500" : ""}`}
            onMouseEnter={() => setHoveredMember(member.id)}
            onMouseLeave={() => setHoveredMember(null)}
          >
            <CardHeader>
              <div className="flex items-center space-x-4">
                <div className="relative w-16 h-16 rounded-full overflow-hidden border border-white/15">
                  <Image
                    src={member.avatarImage}
                    alt={member.name}
                    fill
                    quality={100}
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl">{member.name}</CardTitle>
                  <CardDescription className="text-base font-medium text-blue-300">
                    {member.role}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-0 pb-4 px-4">
              <p className="text-muted-foreground mb-4">{member.bio}</p>
              <div className="flex flex-wrap gap-2">
                {member.social.github && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    onClick={() => openProfile(member, "github")}
                  >
                    <Icon icon="simple-icons:github" className="h-4 w-4"/>
                    GitHub
                  </Button>
                )}

                {member.social.linkedin && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    onClick={() => openProfile(member, "linkedin")}
                  >
                    <Icon icon="simple-icons:linkedin" className="h-4 w-4"/>
                    LinkedIn
                  </Button>
                )}

                {member.social.instagram && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    onClick={() => openProfile(member, "instagram")}
                  >
                    <Icon icon="simple-icons:instagram" className="h-4 w-4"/>
                    Instagram
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AboutUs;