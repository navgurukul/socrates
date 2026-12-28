import { useCallback } from "react";
import { WebContainer } from "@webcontainer/api";
import { createLogger } from "@/lib/logger";
import { useEditorStore } from "@/lib/store/editorStore";
import { useErrorStore } from "@/lib/store/errorStore";
import {
  ensureDirectory,
  getFilesInFolder,
} from "@/lib/fileUtils";

const logger = createLogger("FileSystem");

/** Relative paths only, without empty, "." or ".." parts */
function isValidPath(path: string): boolean {
  return path
    .split("/")
    .every((part) => part.trim() !== "" && part !== "." && part !== "..");
}

export function useFileSystem(instance: WebContainer | null) {
  const createFileInStore = useEditorStore((state) => state.createFile);
  const deleteFile = useEditorStore((state) => state.deleteFile);
  const renameFiles = useEditorStore((state) => state.renameFiles);
  const fileContents = useEditorStore((state) => state.fileContents);
  const setFileOperationError = useErrorStore((state) => state.setFileOperationError);
  
  const createFile = useCallback(
    async (path: string): Promise<{ success: boolean; reason?: string }> => {
      // 1. Update store (existence check is handled by store)
      const result = isValidPath(path)
        ? createFileInStore(path)
        : { success: false, reason: "That name isn't allowed" };
      if (!result.success) {
        setFileOperationError("create", path, new Error(result.reason));
        return result;
      }

      // 2. Update WebContainer filesystem
      if (instance) {
        try {
          await ensureDirectory(instance.fs, path);
          await instance.fs.writeFile(path, "");
        } catch (error) {
          logger.error("Failed to create file in container", { path, error });
          // Set error in error store
          setFileOperationError("create", path, error as Error);
          // Rollback store state on failure
          deleteFile(path);
          return { success: false, reason: "Filesystem error" };
        }
      }
      return { success: true };
    },
    [createFileInStore, deleteFile, instance, setFileOperationError]
  );

  const deletePath = useCallback(
    async (path: string, type: "file" | "folder") => {
      // 1. Validate
      if (type === "file" && !(path in fileContents)) {
        logger.warn("Cannot delete: file does not exist", { path });
        return;
      }

      // 2. Collect affected files
      const affectedPaths = type === "file" ? [path] : getFilesInFolder(path, fileContents);

      // 3. Execute container operation first (can fail)
      if (instance) {
        try {
          await instance.fs.rm(path, { recursive: true, force: true });
        } catch (error) {
          logger.error("Failed to delete path in container", { path, error });
          // Set error in error store
          setFileOperationError("delete", path, error as Error);
          // Container operation failed - no rollback needed (UI not yet updated)
          return;
        }
      }

      // 4. Update Store only after successful container operation
      if (type === "file") {
        deleteFile(path);
      } else {
        // Delete all files in folder
        affectedPaths.forEach((filePath) => {
          deleteFile(filePath);
        });
      }

      logger.debug("Path deleted successfully", { path, type });
    },
    [deleteFile, fileContents, instance, setFileOperationError]
  );

  const renamePath = useCallback(
    async (oldPath: string, newPath: string, type: "file" | "folder") => {
      // 1. Validate
      if (type === "file" && !(oldPath in fileContents)) {
        logger.warn("Cannot rename: file does not exist", { oldPath });
        return;
      }

      // 2. Map each affected path to its new path
      const oldPaths =
        type === "file" ? [oldPath] : getFilesInFolder(oldPath, fileContents);
      const renames = Object.fromEntries(
        oldPaths.map((path) => [path, newPath + path.slice(oldPath.length)])
      );

      if (!isValidPath(newPath)) {
        setFileOperationError(
          "rename",
          oldPath,
          new Error("That name isn't allowed")
        );
        return;
      }
      if (Object.values(renames).some((path) => path in fileContents)) {
        setFileOperationError(
          "rename",
          oldPath,
          new Error(`${newPath} already exists`)
        );
        return;
      }

      // 3. Execute container operation first (can fail)
      if (instance) {
        try {
          await instance.fs.rename(oldPath, newPath);
        } catch (error) {
          logger.error("Failed to rename path in container", {
            oldPath,
            newPath,
            error,
          });
          // Set error in error store
          setFileOperationError("rename", oldPath, error as Error);
          // Container operation failed - no rollback needed (UI not yet updated)
          return;
        }
      }

      // 4. Update Store only after successful container update
      renameFiles(renames);

      logger.debug("Path renamed successfully", { oldPath, newPath, type });
    },
    [fileContents, renameFiles, instance, setFileOperationError]
  );

  return { createFile, deletePath, renamePath };
}
