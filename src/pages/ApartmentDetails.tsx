import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

interface Apartment {
  id: string;
  title: string;
  location: string;
  price: string;
  description: string;
  cover_image: string;
}

interface ApartmentImage {
  id: string;
  image_url: string;
}

export default function ApartmentDetails() {
  const { id } = useParams();

  const [apartment, setApartment] =
    useState<Apartment | null>(null);

  const [images, setImages] =
    useState<ApartmentImage[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    async function fetchApartment() {
      const { data: apartmentData } =
        await supabase
          .from("apartments")
          .select("*")
          .eq("id", id)
          .single();

      const { data: imageData } =
        await supabase
          .from("apartment_images")
          .select("*")
          .eq("apartment_id", id);

      setApartment(apartmentData);
      setImages(imageData || []);
      setLoading(false);
    }

    fetchApartment();
  }, [id]);

  if (loading) {
    return (
      <div className="p-10">
        Loading...
      </div>
    );
  }

  if (!apartment) {
    return (
      <div className="p-10">
        Apartment not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">

      <div className="max-w-7xl mx-auto p-6">

        <Link
          to="/"
          className="text-blue-600"
        >
          ← Back to Listings
        </Link>

        {apartment.cover_image && (
          <img
            src={apartment.cover_image}
            alt={apartment.title}
            className="
              w-full
              h-[450px]
              object-cover
              rounded-xl
              mt-4
            "
          />
        )}

        <div className="bg-white rounded-xl p-6 mt-6 shadow">

          <h1 className="text-4xl font-bold">
            {apartment.title}
          </h1>

          <p className="mt-2 text-gray-500">
            {apartment.location}
          </p>

          <p className="mt-4 text-3xl font-bold text-green-600">
            {apartment.price}
          </p>

          <p className="mt-6 text-gray-700">
            {apartment.description}
          </p>

        </div>

        <div className="mt-10">

          <h2 className="text-2xl font-bold mb-4">
            Apartment Photos
          </h2>

          <div className="grid md:grid-cols-3 gap-4">

            {images.map((image) => (
              <img
                key={image.id}
                src={image.image_url}
                alt=""
                className="
                  w-full
                  rounded-xl
                  object-cover
                "
              />
            ))}

          </div>

        </div>

        <a
          href="https://wa.me/234YOURNUMBER"
          target="_blank"
          rel="noopener noreferrer"
          className="
            inline-block
            mt-10
            bg-green-600
            text-white
            px-8
            py-4
            rounded-xl
            text-lg
          "
        >
          Schedule Inspection
        </a>

      </div>

    </div>
  );
}