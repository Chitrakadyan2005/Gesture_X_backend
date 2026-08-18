import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";
import {
  uploadImage,
  getImages,
  deleteImage,
} from "../controllers/imageController.js";

const router = express.Router();

router.post(
  "/upload",
  authMiddleware,
  upload.single("image"),
  uploadImage
);

router.get("/", authMiddleware, getImages);
router.delete("/:id", authMiddleware, deleteImage);

export default router;