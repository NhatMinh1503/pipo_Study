import { MascotDock } from "@/components/mascot/mascot-dock";
import { companionFor } from "@/lib/mascot/companions";
import { getCurrentProfile } from "@/server/profile";

/** The corner companion, with the pet the learner chose (the Shiba until they pick one). */
export async function UserMascot() {
  const profile = await getCurrentProfile();
  return <MascotDock companion={companionFor(profile?.companion_pet)} />;
}
