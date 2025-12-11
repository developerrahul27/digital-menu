"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Badge } from "~/components/ui/badge";
import { ImageUpload } from "~/components/ImageUpload";
import { useAuth } from "~/lib/auth";
import { api } from "~/trpc/react";

export default function MenuManagementPage() {
  const router = useRouter();
  const params = useParams();
  const restaurantId = params.restaurantId as string;
  const { token, isLoading } = useAuth();

  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isDishOpen, setIsDishOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [dishName, setDishName] = useState("");
  const [dishDescription, setDishDescription] = useState("");
  const [dishPrice, setDishPrice] = useState("");
  const [dishImageUrl, setDishImageUrl] = useState("");
  const [dishSpiceLevel, setDishSpiceLevel] = useState<string>("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [editingDish, setEditingDish] = useState<{
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string | null;
    spiceLevel: number | null;
    categories: { categoryId: string }[];
  } | null>(null);
  const [dishError, setDishError] = useState("");

  const { data: restaurant } = api.restaurants.getById.useQuery(
    { id: restaurantId },
    { enabled: !!token }
  );

  const { data: categories, refetch: refetchCategories } = api.categories.getByRestaurant.useQuery(
    { restaurantId },
    { enabled: !!token }
  );

  const { data: dishes, refetch: refetchDishes } = api.dishes.getByRestaurant.useQuery(
    { restaurantId },
    { enabled: !!token }
  );

  const createCategoryMutation = api.categories.create.useMutation({
    onSuccess: () => {
      setIsCategoryOpen(false);
      setCategoryName("");
      setCategoryError("");
      void refetchCategories();
    },
    onError: (err) => setCategoryError(err.message),
  });

  const deleteCategoryMutation = api.categories.delete.useMutation({
    onSuccess: () => void refetchCategories(),
  });

  const createDishMutation = api.dishes.create.useMutation({
    onSuccess: () => {
      resetDishForm();
      void refetchDishes();
    },
    onError: (err) => setDishError(err.message),
  });

  const updateDishMutation = api.dishes.update.useMutation({
    onSuccess: () => {
      resetDishForm();
      void refetchDishes();
    },
    onError: (err) => setDishError(err.message),
  });

  const deleteDishMutation = api.dishes.delete.useMutation({
    onSuccess: () => void refetchDishes(),
  });

  useEffect(() => {
    if (!isLoading && !token) {
      router.push("/auth");
    }
  }, [isLoading, token, router]);

  const resetDishForm = () => {
    setIsDishOpen(false);
    setDishName("");
    setDishDescription("");
    setDishPrice("");
    setDishImageUrl("");
    setDishSpiceLevel("");
    setSelectedCategories([]);
    setEditingDish(null);
    setDishError("");
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      setCategoryError("Category name is required");
      return;
    }
    createCategoryMutation.mutate({ restaurantId, name: categoryName });
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm("Are you sure? This will remove the category from all dishes.")) {
      deleteCategoryMutation.mutate({ id });
    }
  };

  const handleSaveDish = (e: React.FormEvent) => {
    e.preventDefault();
    setDishError("");

    if (!dishName || !dishDescription || !dishPrice || selectedCategories.length === 0) {
      setDishError("Please fill all required fields and select at least one category");
      return;
    }

    const price = parseFloat(dishPrice);
    if (isNaN(price) || price < 0) {
      setDishError("Please enter a valid price");
      return;
    }

    const spiceLevel = dishSpiceLevel ? parseInt(dishSpiceLevel) : undefined;

    if (editingDish) {
      updateDishMutation.mutate({
        id: editingDish.id,
        name: dishName,
        description: dishDescription,
        price,
        imageUrl: dishImageUrl || null,
        spiceLevel: spiceLevel ?? null,
        categoryIds: selectedCategories,
        deleteOldImage: editingDish.imageUrl && dishImageUrl && editingDish.imageUrl !== dishImageUrl ? editingDish.imageUrl : undefined,
      });
    } else {
      createDishMutation.mutate({
        restaurantId,
        name: dishName,
        description: dishDescription,
        price,
        imageUrl: dishImageUrl || undefined,
        spiceLevel,
        categoryIds: selectedCategories,
      });
    }
  };

  const handleEditDish = (dish: {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string | null;
    spiceLevel: number | null;
    categories: { categoryId: string }[];
  }) => {
    setEditingDish(dish);
    setDishName(dish.name);
    setDishDescription(dish.description);
    setDishPrice(dish.price.toString());
    setDishImageUrl(dish.imageUrl ?? "");
    setDishSpiceLevel(dish.spiceLevel?.toString() ?? "");
    setSelectedCategories(dish.categories.map((c) => c.categoryId));
    setIsDishOpen(true);
  };

  const handleDeleteDish = (id: string) => {
    if (confirm("Are you sure you want to delete this dish?")) {
      deleteDishMutation.mutate({ id });
    }
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  if (isLoading || !token) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div>
            <Link href="/" className="text-sm text-blue-600 hover:underline">
              ← Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold">{restaurant?.name}</h1>
            <p className="text-sm text-gray-600">{restaurant?.location}</p>
          </div>
          <Button asChild variant="outline">
            <Link href={`/menu/${restaurant?.slug}`} target="_blank">
              View Public Menu
            </Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Categories</h2>
              <Button onClick={() => setIsCategoryOpen(true)}>Add Category</Button>
            </div>
            <div className="space-y-2">
              {categories && categories.length > 0 ? (
                categories.map((category) => (
                  <Card key={category.id}>
                    <CardHeader className="flex flex-row items-center justify-between p-4">
                      <div>
                        <CardTitle className="text-base">{category.name}</CardTitle>
                        <p className="text-sm text-gray-500">
                          {category._count.dishes} dish(es)
                        </p>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteCategory(category.id)}
                      >
                        Delete
                      </Button>
                    </CardHeader>
                  </Card>
                ))
              ) : (
                <p className="text-gray-600">No categories yet</p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Dishes</h2>
              <Button onClick={() => setIsDishOpen(true)}>Add Dish</Button>
            </div>
            <div className="space-y-2">
              {dishes && dishes.length > 0 ? (
                dishes.map((dish) => (
                  <Card key={dish.id}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        {dish.imageUrl && (
                          <div className="relative h-20 w-20 overflow-hidden rounded">
                            <Image
                              src={dish.imageUrl}
                              alt={dish.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold">{dish.name}</h3>
                              <p className="text-sm text-gray-600">{dish.description}</p>
                              <p className="mt-1 font-semibold text-green-600">
                                ${dish.price.toFixed(2)}
                              </p>
                              {dish.spiceLevel && (
                                <p className="text-sm">
                                  🌶️ Spice: {dish.spiceLevel}/5
                                </p>
                              )}
                              <div className="mt-2 flex flex-wrap gap-1">
                                {dish.categories.map((dc) => (
                                  <Badge key={dc.category.id} variant="secondary">
                                    {dc.category.name}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditDish(dish)}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteDish(dish.id)}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-gray-600">No dishes yet</p>
              )}
            </div>
          </div>
        </div>
      </main>

      <Dialog open={isCategoryOpen} onOpenChange={setIsCategoryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Category</DialogTitle>
            <DialogDescription>Create a new menu category</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCategory} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="categoryName">Category Name</Label>
              <Input
                id="categoryName"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g., Starters, Main Course"
                required
              />
            </div>
            {categoryError && <p className="text-sm text-red-600">{categoryError}</p>}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCategoryOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={createCategoryMutation.isPending}
              >
                Create
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDishOpen} onOpenChange={(open) => { if (!open) resetDishForm(); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingDish ? "Edit Dish" : "Add Dish"}</DialogTitle>
            <DialogDescription>
              {editingDish ? "Update dish details" : "Create a new dish"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveDish} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dishName">Dish Name *</Label>
              <Input
                id="dishName"
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
                placeholder="e.g., Margherita Pizza"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dishDescription">Description *</Label>
              <Textarea
                id="dishDescription"
                value={dishDescription}
                onChange={(e) => setDishDescription(e.target.value)}
                placeholder="Describe the dish..."
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dishPrice">Price ($) *</Label>
              <Input
                id="dishPrice"
                type="number"
                step="0.01"
                min="0"
                value={dishPrice}
                onChange={(e) => setDishPrice(e.target.value)}
                placeholder="9.99"
                required
              />
            </div>
            <ImageUpload
              onUploadComplete={setDishImageUrl}
              currentImageUrl={dishImageUrl}
              disabled={createDishMutation.isPending || updateDishMutation.isPending}
            />
            <div className="space-y-2">
              <Label htmlFor="dishSpiceLevel">Spice Level (0-5)</Label>
              <Select value={dishSpiceLevel} onValueChange={setDishSpiceLevel}>
                <SelectTrigger>
                  <SelectValue placeholder="Select spice level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">None</SelectItem>
                  <SelectItem value="1">1 - Mild</SelectItem>
                  <SelectItem value="2">2 - Medium</SelectItem>
                  <SelectItem value="3">3 - Hot</SelectItem>
                  <SelectItem value="4">4 - Very Hot</SelectItem>
                  <SelectItem value="5">5 - Extreme</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Categories *</Label>
              {categories && categories.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Badge
                      key={category.id}
                      variant={selectedCategories.includes(category.id) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleCategory(category.id)}
                    >
                      {category.name}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-600">
                  Please create categories first
                </p>
              )}
            </div>
            {dishError && <p className="text-sm text-red-600">{dishError}</p>}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={resetDishForm}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={createDishMutation.isPending || updateDishMutation.isPending}
              >
                {editingDish ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

