import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Admin() {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const [coverImage, setCoverImage] =
    useState<File | null>(null);

  const [galleryImages, setGalleryImages] =
    useState<FileList | null>(null);

  const [loading, setLoading] =
    useState(false);

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    try {
      setLoading(true);

      let imageUrl = "";

      // Upload cover image
      if (coverImage) {
        const fileExt =
          coverImage.name.split(".").pop();

        const fileName =
          `cover-${Date.now()}.${fileExt}`;

        const {
          error: uploadError,
        } = await supabase.storage
          .from("apartments")
          .upload(fileName, coverImage);

        if (uploadError) {
          console.error(uploadError);
          alert(uploadError.message);
          return;
        }

        const { data } =
          supabase.storage
            .from("apartments")
            .getPublicUrl(fileName);

        imageUrl = data.publicUrl;
      }

      // Save apartment
      const {
        data: apartmentData,
        error: apartmentError,
      } = await supabase
        .from("apartments")
        .insert({
          title,
          location,
          price,
          description,
          cover_image: imageUrl,
        })
        .select()
        .single();

      if (apartmentError) {
        console.error(apartmentError);
        alert(apartmentError.message);
        return;
      }

      // Upload gallery images
      if (
        galleryImages &&
        apartmentData
      ) {
        for (const file of Array.from(
          galleryImages
        )) {
          const fileExt =
            file.name.split(".").pop();

          const fileName =
            `gallery-${Date.now()}-${Math.random()}.${fileExt}`;

          const {
            error: uploadError,
          } = await supabase.storage
            .from("apartments")
            .upload(fileName, file);

          if (uploadError) {
            console.error(uploadError);
            continue;
          }

          const { data } =
            supabase.storage
              .from("apartments")
              .getPublicUrl(fileName);

          await supabase
            .from("apartment_images")
            .insert({
              apartment_id:
                apartmentData.id,
              image_url:
                data.publicUrl,
            });
        }
      }

      alert(
        "Apartment Added Successfully"
      );

      // Reset form
      setTitle("");
      setLocation("");
      setPrice("");
      setDescription("");
      setCoverImage(null);
      setGalleryImages(null);
    } catch (error) {
      console.error(error);
      alert(
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        Add Apartment
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 bg-white p-6 rounded-xl shadow"
      >

        <input
          type="text"
          placeholder="Apartment Title"
          value={title}
          onChange={(e) =>
            setTitle(e.target.value)
          }
          className="w-full border p-3 rounded"
          required
        />

        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) =>
            setLocation(
              e.target.value
            )
          }
          className="w-full border p-3 rounded"
          required
        />

        <input
          type="text"
          placeholder="Price"
          value={price}
          onChange={(e) =>
            setPrice(e.target.value)
          }
          className="w-full border p-3 rounded"
          required
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) =>
            setDescription(
              e.target.value
            )
          }
          className="w-full border p-3 rounded h-40"
          required
        />

        <div>
          <label className="block mb-2 font-medium">
            Cover Image
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setCoverImage(
                e.target.files?.[0] ||
                  null
              )
            }
            className="w-full"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Gallery Images
          </label>

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) =>
              setGalleryImages(
                e.target.files
              )
            }
            className="w-full"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          {loading
            ? "Uploading..."
            : "Save Apartment"}
        </button>

      </form>

    </div>
  );
}