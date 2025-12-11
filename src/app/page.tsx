"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { useAuth } from "~/lib/auth";
import { api } from "~/trpc/react";

const createRestaurantSchema = z.object({
  name: z.string().min(1, "Restaurant name is required"),
  location: z.string().min(1, "Location is required"),
  slug: z.string().optional(),
});

type CreateRestaurantForm = z.infer<typeof createRestaurantSchema>;

export default function DashboardPage() {
  const router = useRouter();
  const { user, token, logout, isLoading } = useAuth();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const form = useForm<CreateRestaurantForm>({
    resolver: zodResolver(createRestaurantSchema),
    defaultValues: {
      name: "",
      location: "",
      slug: "",
    },
  });

  const { data: restaurants, isLoading: restaurantsLoading, refetch } = api.restaurants.getAll.useQuery(
    undefined,
    { enabled: !!token }
  );

  const createMutation = api.restaurants.create.useMutation({
    onSuccess: () => {
      setIsCreateOpen(false);
      form.reset();
      void refetch();
    },
    onError: (err) => {
      form.setError("root", { message: err.message });
    },
  });

  const deleteMutation = api.restaurants.delete.useMutation({
    onSuccess: () => {
      void refetch();
    },
  });

  useEffect(() => {
    if (!isLoading && !token) {
      router.push("/auth");
    }
  }, [isLoading, token, router]);

  if (isLoading || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  const handleCreate = (data: CreateRestaurantForm) => {
    createMutation.mutate({ 
      name: data.name, 
      location: data.location, 
      slug: data.slug ?? undefined 
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this restaurant?")) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <h1 className="text-2xl font-bold">Digital Menu</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.fullName}</span>
            <Button variant="outline" size="sm" onClick={logout}>
              Logout
            </Button>
              </div>
              </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">My Restaurants</h2>
            <p className="text-gray-600">Manage your restaurant menus</p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>Create Restaurant</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Restaurant</DialogTitle>
                <DialogDescription>
                  Add a new restaurant to manage its menu
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(handleCreate)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Restaurant Name</Label>
                  <Input
                    id="name"
                    {...form.register("name")}
                    placeholder="e.g., Joe's Pizzeria"
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-600">{form.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    {...form.register("location")}
                    placeholder="e.g., New York, NY"
                  />
                  {form.formState.errors.location && (
                    <p className="text-sm text-red-600">{form.formState.errors.location.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Custom Slug (optional)</Label>
                  <Input
                    id="slug"
                    {...form.register("slug")}
                    placeholder="e.g., joes-pizzeria"
                    onChange={(e) => {
                      const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-");
                      form.setValue("slug", value);
                    }}
                  />
                  <p className="text-xs text-gray-500">
                    Leave empty to auto-generate from name
                  </p>
                </div>
                {form.formState.errors.root && (
                  <p className="text-sm text-red-600">{form.formState.errors.root.message}</p>
                )}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreateOpen(false);
                      form.reset();
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={createMutation.isPending}
                  >
                    {createMutation.isPending ? "Creating..." : "Create"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {restaurantsLoading ? (
          <p className="text-gray-600">Loading restaurants...</p>
        ) : restaurants && restaurants.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((restaurant) => (
              <Card key={restaurant.id}>
                <CardHeader>
                  <CardTitle>{restaurant.name}</CardTitle>
                  <CardDescription>{restaurant.location}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      Slug: <span className="font-mono">{restaurant.slug}</span>
                    </p>
                    <div className="flex gap-2">
                      <Button asChild className="flex-1" size="sm">
                        <Link href={`/r/${restaurant.id}/menu`}>
                          Manage Menu
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="flex-1" size="sm">
                        <Link href={`/menu/${restaurant.slug}`}>
                          View Menu
                        </Link>
                      </Button>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="w-full"
                      onClick={() => handleDelete(restaurant.id)}
                      disabled={deleteMutation.isPending}
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="mb-4 text-gray-600">No restaurants yet</p>
              <Button onClick={() => setIsCreateOpen(true)}>
                Create Your First Restaurant
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
