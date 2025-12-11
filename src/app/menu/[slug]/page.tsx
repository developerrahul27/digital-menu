"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { Button } from "~/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "~/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { api } from "~/trpc/react";
import QRCode from "qrcode";

export default function PublicMenuPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [showQrModal, setShowQrModal] = useState(false);
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const { data: restaurant, isLoading } = api.restaurants.getBySlug.useQuery({ slug });

  const categoriesWithDishes = useMemo(() => 
    restaurant?.categories.filter(
      (category) => category.dishes.length > 0
    ) ?? [],
    [restaurant?.categories]
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      const url = window.location.href;
      QRCode.toDataURL(url, { width: 300, margin: 2 })
        .then(setQrCodeUrl)
        .catch(console.error);
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150;

      for (const category of categoriesWithDishes) {
        const element = categoryRefs.current[category.id];
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveCategory(category.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [categoriesWithDishes]);

  const scrollToCategory = (categoryId: string) => {
    const element = categoryRefs.current[categoryId];
    if (element) {
      const offset = 100;
      const elementPosition = element.offsetTop;
      window.scrollTo({
        top: elementPosition - offset,
        behavior: "smooth",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Loading menu...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Menu Not Found</h1>
          <p className="text-gray-600">The menu you&apos;re looking for doesn&apos;t exist.</p>
        </div>
      </div>
    );
  }

  const activeCategoryName = categoriesWithDishes.find(c => c.id === activeCategory)?.name ?? "";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{restaurant.name}</h1>
              <p className="text-sm text-gray-600">{restaurant.location}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowQrModal(true)}
            >
              QR Code
            </Button>
          </div>
        </div>
      </header>

      {activeCategoryName && (
        <div className="sticky top-[73px] z-30 border-b bg-white/95 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-3">
            <h2 className="text-lg font-semibold text-gray-900">{activeCategoryName}</h2>
          </div>
        </div>
      )}

      <main className="container mx-auto px-4 py-8">
        {categoriesWithDishes.map((category) => {
          const categoryDishes = category.dishes.map(dc => dc.dish);

          return (
            <div
              key={category.id}
              ref={(el) => { categoryRefs.current[category.id] = el; }}
              className="mb-12"
            >
              <h2 className="mb-6 text-3xl font-bold text-gray-900">
                {category.name}
              </h2>

              <div className="space-y-6">
                {categoryDishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="rounded-lg border bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex gap-4">
                      {dish.imageUrl && (
                        <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg">
                          <Image
                            src={dish.imageUrl}
                            alt={dish.name}
                            fill
                            className="object-cover"
                            sizes="96px"
                          />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-xl font-semibold text-gray-900">
                              {dish.name}
                            </h3>
                            {dish.spiceLevel ? dish.spiceLevel > 0 && (
                              <div className="mt-1 flex items-center gap-1">
                                {Array.from({ length: dish.spiceLevel }).map((_, i) => (
                                  <span key={i} className="text-red-500">🌶️</span>
                                ))}
                                <span className="text-sm text-gray-600">
                                  ({dish.spiceLevel}/5)
                                </span>
                              </div>
                            ):""}
                          </div>
                          <p className="text-xl font-bold text-green-600">
                            ${dish.price.toFixed(2)}
                          </p>
                        </div>
                        <p className="mt-2 text-gray-600">{dish.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {categoriesWithDishes.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-gray-600">No menu items available yet.</p>
          </div>
        )}
      </main>

      <Sheet>
        <SheetTrigger asChild>
          <Button
            className="fixed bottom-4 right-4 z-50 h-14 w-14 rounded-full shadow-lg"
            size="icon"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          </Button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Menu Categories</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-2">
            {categoriesWithDishes.map((category) => (
              <Button
                key={category.id}
                variant={activeCategory === category.id ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => scrollToCategory(category.id)}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={showQrModal} onOpenChange={setShowQrModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share this Menu</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            {qrCodeUrl && (
              <div className="relative h-[300px] w-[300px]">
                <Image
                  src={qrCodeUrl}
                  alt="QR Code"
                  fill
                  className="rounded-lg border object-contain"
                />
              </div>
            )}
            <p className="text-center text-sm text-gray-600">
              Scan this QR code to view the menu
            </p>
            <div className="w-full">
              <p className="mb-2 text-sm font-medium">Or share this link:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={typeof window !== "undefined" ? window.location.href : ""}
                  readOnly
                  className="flex-1 rounded-md border px-3 py-2 text-sm"
                  onClick={(e) => e.currentTarget.select()}
                />
                  <Button
                    size="sm"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        void navigator.clipboard.writeText(window.location.href);
                      }
                    }}
                  >
                    Copy
                  </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

