import { Id } from "../../convex/_generated/dataModel";
import { useFiles } from "@/features/projects/hooks/use-file";
import { getFilePath } from "@/lib/buildTree";

export const usePath = (fileId: Id<"files">, projectId: Id<"projects">) => {
  const files = useFiles(projectId);
  if (!files) return [];
  const fullPath = getFilePath(files, fileId);
  return fullPath ? fullPath.split("/") : [];
};
