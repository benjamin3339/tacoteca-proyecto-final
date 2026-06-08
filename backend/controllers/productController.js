import Product from "../models/Product.js";

export const getFlashDeals = async (req, res) => {
  try {
    const products = await Product.find({ stock: { $gt: 0 } }).sort({ originalPrice: -1 });

    const productsWithDiscount = products.map((p) => {
      const productObj = p.toObject();
      productObj.id = productObj._id;
      const discount = productObj.originalPrice && productObj.price 
        ? Math.round(((productObj.originalPrice - productObj.price) / productObj.originalPrice) * 100) 
        : 0;
      return { ...productObj, discount };
    });

    res.json({ products: productsWithDiscount.slice(0, 8) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort } = req.query;
    const query = {};
    
    if (category && category !== "all") {
      query.category = category;
    }
    
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let sortOption = {};
    if (sort === "price-low") sortOption.price = 1;
    else if (sort === "price-high") sortOption.price = -1;
    else sortOption.createdAt = -1;

    const products = await Product.find(query).sort(sortOption);

    const productsWithDiscount = products.map((p) => {
      const productObj = p.toObject();
      productObj.id = productObj._id;
      const discount = productObj.originalPrice && productObj.price 
        ? Math.round(((productObj.originalPrice - productObj.price) / productObj.originalPrice) * 100) 
        : 0;
      return { ...productObj, discount };
    });

    res.json({ products: productsWithDiscount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const productObj = product.toObject();
    productObj.id = productObj._id;
    const discount = productObj.originalPrice && productObj.price 
      ? Math.round(((productObj.originalPrice - productObj.price) / productObj.originalPrice) * 100) 
      : 0;

    res.json({ product: { ...productObj, discount } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    const productObj = product.toObject();
    productObj.id = productObj._id;
    res.status(201).json({ product: productObj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    const productObj = product.toObject();
    productObj.id = productObj._id;
    res.json({ product: productObj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { stock: 0 });
    res.json({ message: "Product Updated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};