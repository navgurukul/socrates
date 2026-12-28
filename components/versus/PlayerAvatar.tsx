import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface PlayerAvatarProps {
  username: string;
  avatarUrl: string | null;
}

export function PlayerAvatar({ username, avatarUrl }: PlayerAvatarProps) {
  return (
    <Avatar className="h-9 w-9 border border-zinc-700 shrink-0">
      <AvatarImage src={avatarUrl || undefined} alt="" />
      <AvatarFallback className="bg-zinc-700 text-white text-xs">
        {username.slice(0, 2).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}
