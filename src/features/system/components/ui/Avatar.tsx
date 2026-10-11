import { useData } from "@/features/system/context/DataContext";

interface AvatarProps {
  userId: string;
  size?: "xs" | "sm" | "md" | "lg";
  showName?: boolean;
}

const sizes = {
  xs: "w-5 h-5 text-[9px]",
  sm: "w-7 h-7 text-xs",
  md: "w-8 h-8 text-sm",
  lg: "w-10 h-10 text-sm",
};

export default function Avatar({ userId, size = "md", showName = false }: AvatarProps) {
  const { state } = useData();
  const user = state.users.find((u) => u.id === userId);
  if (!user) return null;
  return (
    <div className="flex items-center gap-2">
      <div
        className={`rounded-full flex items-center justify-center font-semibold text-white shrink-0 ${sizes[size]}`}
        style={{ background: user.color }}
      >
        {user.avatar}
      </div>
      {showName && <span className="text-sm text-slate-700">{user.name}</span>}
    </div>
  );
}

export function AvatarGroup({ userIds }: { userIds: string[] }) {
  const { state } = useData();
  return (
    <div className="flex -space-x-1.5">
      {userIds.slice(0, 3).map((id) => {
        const user = state.users.find((u) => u.id === id);
        if (!user) return null;
        return (
          <div
            key={id}
            title={user.name}
            className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-semibold text-white ring-2 ring-white shrink-0"
            style={{ background: user.color }}
          >
            {user.avatar}
          </div>
        );
      })}
      {userIds.length > 3 && (
        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-semibold bg-slate-200 text-slate-600 ring-2 ring-white">
          +{userIds.length - 3}
        </div>
      )}
    </div>
  );
}
