const memeTemplateSchema = require("../models/memeTemplateSchema");
const AsyncHandler = require("../utils/AsyncHandler");
const AppError = require("../utils/AppError");
const resHandler = require("../utils/resHandler");
const { cloudDelete } = require("../services/cloudUpload");
const cloudinary = require('cloudinary').v2;

function cleanSocial(raw, platform) {
    if (raw === undefined || raw === null || raw === "") return "";
    if (typeof raw !== "string") throw new AppError(`${platform} must be text`, 400);
    const value = raw.trim();
    if (!value) return "";
    if (value.length > 120) throw new AppError(`${platform} link is too long`, 400);
    if (/^https?:\/\//i.test(value)) {
        const host = platform === "Instagram" ? "(?:www\\.)?instagram\\.com" : "(?:www\\.)?tiktok\\.com";
        if (!new RegExp(`^https://${host}/`, "i").test(value)) {
            throw new AppError(`Enter a valid ${platform} handle or link`, 400);
        }
        return value;
    }
    const handle = value.replace(/^@+/, "");
    if (!/^[A-Za-z0-9._]{1,40}$/.test(handle)) throw new AppError(`Enter a valid ${platform} handle or link`, 400);
    return handle;
}

const uploadTemplate = AsyncHandler(async (req, res) => {
    const { name, tags, description, creatorName, instagram, tiktok, imageDataUrl, text, texts, look, size, textPositions, allCaps, shrinkAbove, textAlignment } = req.body;

    if (typeof name !== "string" || !name.trim()) throw new AppError("Meme name is required", 400);
    if (name.trim().length > 100) throw new AppError("Meme name must be 100 characters or fewer", 400);
    if (description !== undefined && description !== null && typeof description !== "string") throw new AppError("Description must be text", 400);
    if (typeof description === "string" && description.trim().length > 300) throw new AppError("Description must be 300 characters or fewer", 400);
    if (creatorName !== undefined && creatorName !== null && typeof creatorName !== "string") throw new AppError("Name must be text", 400);
    if (typeof creatorName === "string" && creatorName.trim().length > 60) throw new AppError("Name must be 60 characters or fewer", 400);
    const cleanInstagram = cleanSocial(instagram, "Instagram");
    const cleanTiktok = cleanSocial(tiktok, "TikTok");
    if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === "string")) throw new AppError("Tags must be a list of text values", 400);
    if (typeof imageDataUrl !== "string" || !/^data:image\/(?:png|jpe?g|webp);base64,/.test(imageDataUrl)) {
        throw new AppError("Choose a PNG, JPG, or WebP meme image", 400);
    }
    if (imageDataUrl.length > 5_500_000) throw new AppError("Image must be smaller than 4 MB", 413);
    if (!Array.isArray(texts) || !texts.length) throw new AppError("Add at least one text layer", 400);
    if (!Array.isArray(textPositions) || textPositions.length !== texts.length) throw new AppError("Text positions do not match the text layers", 400);

    const imageResult = await cloudinary.uploader.upload(imageDataUrl, {
        asset_folder: "rexedup/meme-templates",
        folder: "meme-templates",
        resource_type: "image",
    });

    try {
        const template = await memeTemplateSchema.create({
            name: name.trim(),
            tags: [...new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))],
            description: typeof description === "string" ? description.trim() : "",
            creatorName: typeof creatorName === "string" && creatorName.trim() ? creatorName.trim() : "Anonymous",
            instagram: cleanInstagram,
            tiktok: cleanTiktok,
            image: imageResult.secure_url,
            text: typeof text === "string" ? text : "",
            texts,
            look: look && typeof look === "object" ? look : {},
            size: Number.isFinite(Number(size)) ? Number(size) : 14,
            textPositions,
            allCaps: Boolean(allCaps),
            shrinkAbove: Boolean(shrinkAbove),
            textAlignment: ["left", "center", "right"].includes(textAlignment) ? textAlignment : "center",
        });

        return resHandler.success(res, 201, "Meme template uploaded", template);
    } catch (error) {
        await cloudDelete({ folder: "meme-templates", file: imageResult.secure_url });
        throw error;
    }
});

const getTemplates = AsyncHandler(async (req, res) => {
    const templates = await memeTemplateSchema.find().sort({ createdAt: -1 });
    return resHandler.success(res, 200, "Meme templates fetched", templates);
});

const updateTemplate = AsyncHandler(async (req, res) => {
    const { name, tags } = req.body;
    const updates = {};
    if (name !== undefined) {
        if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
            throw new AppError("Meme name must be between 1 and 100 characters", 400);
        }
        updates.name = name.trim();
    }
    if (tags !== undefined) {
        if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === "string")) {
            throw new AppError("Tags must be a list of text values", 400);
        }
        updates.tags = [...new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
    }
    if (!Object.keys(updates).length) throw new AppError("Provide a name or tags to update", 400);

    const template = await memeTemplateSchema.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!template) throw new AppError("Meme template not found", 404);
    return resHandler.success(res, 200, "Meme template updated", template);
});

const deleteTemplate = AsyncHandler(async (req, res) => {
    const template = await memeTemplateSchema.findById(req.params.id);
    if (!template) throw new AppError("Meme template not found", 404);

    await cloudDelete({ folder: "meme-templates", file: template.image });
    await template.deleteOne();
    return resHandler.success(res, 200, "Meme template deleted");
});

module.exports = { uploadTemplate, getTemplates, updateTemplate, deleteTemplate };
