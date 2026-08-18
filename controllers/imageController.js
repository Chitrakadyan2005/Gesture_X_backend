import prisma from "../config/prisma.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";

const uploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(buffer).pipe(stream);
  });
};

export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image uploaded",
      });
    }

    const { type } = req.body;

    if (!["CAMERA", "WHITEBOARD"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image type",
      });
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      "GestureX"
    );

    const image = await prisma.image.create({
      data: {
        imageUrl: result.secure_url,
        type,
        userId: req.user.id,
      },
    });

    res.status(201).json({
      success: true,
      image,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Image upload failed",
    });
  }
};

export const getImages = async (req, res) => {
  try {
    const images = await prisma.image.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json({
      success: true,
      images,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Failed to fetch images",
    });
  }
};

export const deleteImage = async (req, res) => {
  try {
    const image = await prisma.image.findUnique({
      where: {
        id: Number(req.params.id),
      },
    });

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    if (image.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    await prisma.image.delete({
      where: {
        id: image.id,
      },
    });

    res.json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Delete failed",
    });
  }
};