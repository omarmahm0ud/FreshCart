export type Category = {
  _id: string;
  name: string;
  image?: string;
};

export type Brand = {
  _id: string;
  name: string;
  image?: string;
};

export type Subcategory = {
  _id: string;
  name: string;
  category?: string | Category;
};

export type Product = {
  _id: string;
  title: string;
  imageCover?: string;
  images?: string[];
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  quantity?: number;
  category?: { _id?: string; name?: string };
  brand?: { _id?: string; name?: string };
};
