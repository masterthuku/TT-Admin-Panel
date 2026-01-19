/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Loader2 } from "lucide-react";

export default function AddCarForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    make: "",
    modelName: "",
    year: "",
    registration: "",
    seats: "",
    transmission: "",
    fuelType: "",
    color: "",
    dailyPrice: "",
    status: "Available",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/cars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to add car");
      }

      alert("Vehicle added successfully!");
      router.push("/admin/cars");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto rounded-xl bg-white p-6 sm:p-8 shadow-lg">
      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          <AlertCircle className="h-5 w-5" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {/* Make */}
          <div className="space-y-2">
            <Label>Make *</Label>
            <Input
              required
              value={formData.make}
              onChange={(e) =>
                setFormData({ ...formData, make: e.target.value })
              }
            />
          </div>

          {/* Model */}
          <div className="space-y-2">
            <Label>Model *</Label>
            <Input
              required
              value={formData.modelName}
              onChange={(e) =>
                setFormData({ ...formData, modelName: e.target.value })
              }
            />
          </div>

          {/* Year */}
          <div className="space-y-2">
            <Label>Year *</Label>
            <Input
              type="number"
              required
              value={formData.year}
              onChange={(e) =>
                setFormData({ ...formData, year: e.target.value })
              }
            />
          </div>

          {/* Registration */}
          <div className="space-y-2">
            <Label>Registration Number *</Label>
            <Input
              required
              value={formData.registration}
              onChange={(e) =>
                setFormData({ ...formData, registration: e.target.value })
              }
            />
          </div>

          {/* Seats */}
          <div className="space-y-2">
            <Label>Seats *</Label>
            <Input
              type="number"
              min="2"
              required
              value={formData.seats}
              onChange={(e) =>
                setFormData({ ...formData, seats: e.target.value })
              }
            />
          </div>

          {/* Transmission */}
          <div className="space-y-2">
            <Label>Transmission *</Label>
            <Select
              value={formData.transmission}
              onValueChange={(v) =>
                setFormData({ ...formData, transmission: v })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select transmission" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Automatic">Automatic</SelectItem>
                <SelectItem value="Manual">Manual</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Fuel */}
          <div className="space-y-2">
            <Label>Fuel Type *</Label>
            <Select
              value={formData.fuelType}
              onValueChange={(v) =>
                setFormData({ ...formData, fuelType: v })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select fuel type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Petrol">Petrol</SelectItem>
                <SelectItem value="Diesel">Diesel</SelectItem>
                <SelectItem value="Hybrid">Hybrid</SelectItem>
                <SelectItem value="Electric">Electric</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Color */}
          <div className="space-y-2">
            <Label>Color *</Label>
            <Input
              required
              value={formData.color}
              onChange={(e) =>
                setFormData({ ...formData, color: e.target.value })
              }
            />
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label>Daily Hiring Price (KSh) *</Label>
            <Input
              type="number"
              min="1000"
              required
              value={formData.dailyPrice}
              onChange={(e) =>
                setFormData({ ...formData, dailyPrice: e.target.value })
              }
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancel
          </Button>

          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Adding Vehicle...
              </>
            ) : (
              "Add Vehicle"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
