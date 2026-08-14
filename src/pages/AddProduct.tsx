import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsApi, categoriesApi } from '../services/api';
import { extractErrorMessage } from '../services/api';
import { useProducts } from '../context/ProductsContext';
import type { Category } from '../types';
import Toast, { type ToastType } from '../components/Toast';

interface FormErrors {
  title?: string;
  price?: string;
  categoryId?: string;
  images?: string;
}

interface ToastState {
  message: string;
  type: ToastType;
}

export default function AddProduct() {
  const navigate = useNavigate();
  const { addProduct } = useProducts();

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [images, setImages] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await categoriesApi.getAll();
        setCategories(data);
      } catch (err) {
        setToast({ message: extractErrorMessage(err), type: 'error' });
      } finally {
        setCategoriesLoading(false);
      }
    };
    load();
  }, []);

  const isValidUrl = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const validate = () => {
    const newErrors: FormErrors = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    else if (title.trim().length > 150) newErrors.title = 'Title must be at most 150 characters';
    if (price === '') newErrors.price = 'Price is required';
    else if (isNaN(Number(price))) newErrors.price = 'Price must be a number';
    else if (Number(price) < 0) newErrors.price = 'Price must be a positive number';
    if (!categoryId) newErrors.categoryId = 'Category is required';

    const imageList = images
      .split(/[\n,]/)
      .map((url) => url.trim())
      .filter(Boolean);
    const invalidImage = imageList.find((url) => !isValidUrl(url));
    if (invalidImage) newErrors.images = `"${invalidImage}" is not a valid URL (must start with http:// or https://)`;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const imageList = images
        .split(/[\n,]/)
        .map((url) => url.trim())
        .filter(Boolean);

      const payload = {
        title: title.trim(),
        price: Number(price),
        description: description.trim(),
        categoryId: Number(categoryId),
        images:
          imageList.length > 0
            ? imageList
            : ['https://placehold.co/600x400?text=Product'],
      };

      const created = await productsApi.create(payload);
      addProduct(created);
      setToast({ message: 'Product created successfully!', type: 'success' });

      setTitle('');
      setPrice('');
      setDescription('');
      setCategoryId('');
      setImages('');
      setTimeout(() => navigate('/'), 900);
    } catch (err) {
      setToast({ message: extractErrorMessage(err), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (hasError?: string) =>
    `w-full px-3 py-2.5 bg-white text-gray-900 placeholder-gray-400 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
      hasError ? 'border-red-500' : 'border-gray-300'
    }`;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
        <p className="mt-1 text-sm text-gray-500">Create a product and add it to the catalog.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5"
      >
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            maxLength={150}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Product title"
            className={inputClass(errors.title)}
          />
          <div className="flex justify-between mt-1">
            {errors.title ? (
              <p className="text-xs text-red-600">{errors.title}</p>
            ) : (
              <span />
            )}
            <span className="text-xs text-gray-400">{title.length}/150</span>
          </div>
        </div>

        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
            Price <span className="text-red-500">*</span>
          </label>
          <input
            id="price"
            type="number"
            min="0"
            step="any"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            className={inputClass(errors.price)}
          />
          {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price}</p>}
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Optional product description"
            className={inputClass()}
          />
        </div>

        <div>
          <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            id="categoryId"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={categoriesLoading}
            className={`${inputClass(errors.categoryId)} disabled:bg-gray-100`}
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.categoryId && <p className="mt-1 text-xs text-red-600">{errors.categoryId}</p>}
        </div>

        <div>
          <label htmlFor="images" className="block text-sm font-medium text-gray-700 mb-1">
            Images (URLs)
          </label>
          <textarea
            id="images"
            value={images}
            onChange={(e) => setImages(e.target.value)}
            rows={2}
            placeholder="Optional. One image URL per line, or comma-separated"
            className={inputClass(errors.images)}
          />
          {errors.images && <p className="mt-1 text-xs text-red-600">{errors.images}</p>}
          <p className="mt-1 text-xs text-gray-400">
            Optional. Enter image URLs separated by newlines or commas. If left empty, a
            placeholder image will be used.
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={loading || categoriesLoading}
            className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {loading ? 'Creating...' : 'Create Product'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}