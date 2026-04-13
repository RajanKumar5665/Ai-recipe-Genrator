import PantryItem from "../models/pantryItem.model.js";

export const getPantryItems = async (req, res) => {
    try {
        const { category, is_running_low, search } = req.query;

        // Base filter: only items belonging to the logged-in user
        const filter = { user: req.user._id };

        // Apply category filter if provided and not "All"
        if (category && category !== "All") {
            filter.category = category;
        }

        if (is_running_low === "true") {
            filter.is_running_low = true;
        }

        if (search && search.trim() !== "") {
            filter.name = { $regex: search.trim(), $options: "i" };
        }

        const items = await PantryItem.find(filter).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: items.length,
            data: { items }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching pantry items"
        });
    }
};

 // Get stats for pantry dashboard
export const getPantryStats = async (req, res) => {
    try {
        const userId = req.user._id;

        
        const totalItems      = await PantryItem.countDocuments({ user: userId });
        const runningLowCount = await PantryItem.countDocuments({ user: userId, is_running_low: true });

        // Expiring within 7 days
        const today          = new Date();
        const sevenDaysLater = new Date();
        sevenDaysLater.setDate(today.getDate() + 7);

        const expiringSoonCount = await PantryItem.countDocuments({
            user: userId,
            expiry_date: { $gte: today, $lte: sevenDaysLater }
        });

        res.status(200).json({
            success: true,
            data: {
                stats: {
                    total_items:          totalItems,
                    running_low_count:    runningLowCount,
                    expiring_soon_count:  expiringSoonCount,
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching pantry stats"
        });
    }
};

export const addPantryItem = async (req, res) => {
    try {
        const { name, quantity, unit, category, expiry_date, is_running_low } = req.body;
                                                         

        const newItem = new PantryItem({
            user: req.user._id,
            name,
            quantity,
            unit,
            category,
            expiry_date: expiry_date ? new Date(expiry_date) : null,
            is_running_low: is_running_low ?? false,
            
        });

        await newItem.save();

        res.status(201).json({
            success: true,
            message: "Pantry item added successfully",
            data: { item: newItem }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error adding pantry item"
        });
    }
};

export const deletePantryItem = async (req, res) => {
      try {
        const { id } = req.params;

        const item = await PantryItem.findOne({ _id: id, user: req.user._id });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Pantry item not found"
            });
        }

        await item.deleteOne();

        res.status(200).json({
            success: true,
            message: "Pantry item deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error deleting pantry item"
        });
    }
};

export const updatePantryItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, quantity, unit, category, expiry_date, is_running_low } = req.body;

        const item = await PantryItem.findOne({ _id: id, user: req.user._id });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Pantry item not found"
            });
        }

        if (name !== undefined)         item.name         = name;
        if (quantity !== undefined)     item.quantity     = quantity;
        if (unit !== undefined)         item.unit         = unit;
        if (category !== undefined)     item.category     = category;
        if (is_running_low !== undefined) item.is_running_low = is_running_low;


        if (expiry_date !== undefined) {
            item.expiry_date = expiry_date ? new Date(expiry_date) : null;
        }

        await item.save();

        res.status(200).json({
            success: true,
            message: "Pantry item updated successfully",
            data: { item }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error updating pantry item"
        });
    }
};