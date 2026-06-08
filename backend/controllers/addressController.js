import Address from "../models/Address.js";

export const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ userId: req.user.id }).sort({ createdAt: 1 });
    
    const formattedAddresses = addresses.map((addr) => {
      const obj = addr.toObject();
      obj.id = obj._id;
      return obj;
    });

    res.json({ addresses: formattedAddresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addAddress = async (req, res) => {
  try {
    const { label, address, city, state, zip, isDefault, lat, lng } = req.body;

    if (lat == null || lng == null) {
      return res.status(400).json({ message: "Location coordinates are required. Please allow location access." });
    }

    const currentAddresses = await Address.find({ userId: req.user.id });

    let makeDefault = isDefault;
    if (currentAddresses.length === 0) makeDefault = true;

    if (makeDefault) {
      await Address.updateMany({ userId: req.user.id }, { isDefault: false });
    }

    await Address.create({
      userId: req.user.id,
      label,
      address,
      city,
      state,
      zip,
      isDefault: makeDefault,
      lat: Number(lat),
      lng: Number(lng),
    });

    const addresses = await Address.find({ userId: req.user.id }).sort({ createdAt: 1 });
    
    const formattedAddresses = addresses.map((addr) => {
      const obj = addr.toObject();
      obj.id = obj._id;
      return obj;
    });

    res.status(201).json({ addresses: formattedAddresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAddress = async (req, res) => {
  try {
    const { label, address, city, state, zip, isDefault, lat, lng } = req.body;

    if (lat == null || lng == null) {
      return res.status(400).json({ message: "Location coordinates are required. Please allow location access." });
    }

    if (isDefault) {
      await Address.updateMany({ userId: req.user.id }, { isDefault: false });
    }

    const data = {};
    if (label !== undefined) data.label = label;
    if (address !== undefined) data.address = address;
    if (city !== undefined) data.city = city;
    if (state !== undefined) data.state = state;
    if (zip !== undefined) data.zip = zip;
    if (isDefault !== undefined) data.isDefault = isDefault;
    if (lat != null) data.lat = Number(lat);
    if (lng != null) data.lng = Number(lng);

    const updatedAddress = await Address.findByIdAndUpdate(req.params.id, data, { new: true });
    
    if (!updatedAddress) {
      return res.status(404).json({ message: "Address not found" });
    }

    const addresses = await Address.find({ userId: req.user.id }).sort({ createdAt: 1 });
    
    const formattedAddresses = addresses.map((addr) => {
      const obj = addr.toObject();
      obj.id = obj._id;
      return obj;
    });

    res.json({ addresses: formattedAddresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    await Address.findByIdAndDelete(req.params.id);
  } catch (err) {
    console.log(err.message);
  }

  try {
    const addresses = await Address.find({ userId: req.user.id }).sort({ createdAt: 1 });
    
    const formattedAddresses = addresses.map((addr) => {
      const obj = addr.toObject();
      obj.id = obj._id;
      return obj;
    });

    res.json({ addresses: formattedAddresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};