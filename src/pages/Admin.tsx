import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

interface Apartment {
  id: string;
  title: string;
  location: string;
  price: string;
  description: string;
  cover_image: string | null;
}

export default function Admin() {
  const [apartments, setApartments] = useState<Apartment[]>([]);

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const [coverImage, setCoverImage] =
    useState<File | null>(null);

  const [galleryImages, setGalleryImages] =
    useState<FileList | null>(null);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(false);

  useEffect(() => {
    fetchApartments();
  }, []);

  async function fetchApartments() {
    const { data, error } = await supabase
      .from("apartments")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error(error);
      return;
    }

    setApartments((data as Apartment[]) || []);
  }

  async function deleteApartment(id: string) {
    const confirmed = window.confirm(
      "Delete this apartment?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("apartments")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }

    fetchApartments();
  }

  function startEdit(apartment: Apartment) {
    setEditingId(apartment.id);

    setTitle(apartment.title);
    setLocation(apartment.location);
    setPrice(apartment.price);
    setDescription(apartment.description);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function resetForm() {
    setEditingId(null);

    setTitle("");
    setLocation("");
    setPrice("");
    setDescription("");

    setCoverImage(null);
    setGalleryImages(null);
  }

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    try {
      setLoading(true);

      let imageUrl = "";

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
          alert(uploadError.message);
          return;
        }

        const { data } =
          supabase.storage
            .from("apartments")
            .getPublicUrl(fileName);

        imageUrl = data.publicUrl;
      }

      if (editingId) {
        const updateData: Partial<Apartment> =
          {
            title,
            location,
            price,
            description,
          };

        if (imageUrl) {
          updateData.cover_image =
            imageUrl;
        }

        const { error } =
          await supabase
            .from("apartments")
            .update(updateData)
            .eq("id", editingId);

        if (error) {
          alert(error.message);
          return;
        }

      } else {

        const {
          data: apartmentData,
          error,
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

        if (error) {
          alert(error.message);
          return;
        }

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
              console.error(
                uploadError
              );
              continue;
            }

            const { data } =
              supabase.storage
                .from("apartments")
                .getPublicUrl(
                  fileName
                );

            await supabase
              .from(
                "apartment_images"
              )
              .insert({
                apartment_id:
                  apartmentData.id,
                image_url:
                  data.publicUrl,
              });
          }
        }
      }

      alert(
        editingId
          ? "Apartment Updated"
          : "Apartment Added"
      );

      resetForm();

      await fetchApartments();

    } catch (error) {
      console.error(error);

      alert(
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">
        {editingId
          ? "Edit Apartment"
          : "Add Apartment"}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="
          bg-white
          p-6
          rounded-xl
          shadow
          space-y-4
        "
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
          />
        </div>

        {!editingId && (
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
            />
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="
              bg-green-600
              text-white
              px-6
              py-3
              rounded-lg
            "
          >
            {loading
              ? "Saving..."
              : editingId
              ? "Update Apartment"
              : "Save Apartment"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="
                bg-gray-600
                text-white
                px-6
                py-3
                rounded-lg
              "
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-12">
        <h2 className="text-3xl font-bold mb-6">
          Manage Apartments
        </h2>

        <div className="space-y-4">
          {apartments.map(
            (apartment) => (
              <div
                key={apartment.id}
                className="
                  bg-white
                  rounded-xl
                  shadow
                  p-4
                  flex
                  justify-between
                  items-center
                "
              >
                <div>
                  <h3 className="font-bold text-lg">
                    {apartment.title}
                  </h3>

                  <p>
                    {apartment.location}
                  </p>

                  <p className="text-green-600 font-bold">
                    {apartment.price}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      startEdit(
                        apartment
                      )
                    }
                    className="
                      bg-blue-600
                      text-white
                      px-4
                      py-2
                      rounded
                    "
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      deleteApartment(
                        apartment.id
                      )
                    }
                    className="
                      bg-red-600
                      text-white
                      px-4
                      py-2
                      rounded
                    "
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}