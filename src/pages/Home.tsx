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

export default function Home() {
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadApartments() {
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

    setApartments(data || []);
    setLoading(false);
  }

  useEffect(() => {
    void loadApartments();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <h1 className="text-4xl font-bold">
          Loading Apartments...
        </h1>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-slate-100">

      {/* Hero Section */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">

          <h1 className="text-5xl font-bold">
            Apartments For my Sweet Daughter to Rent in Uyo
          </h1>

          <p className="mt-4 text-slate-300 text-lg">
            Browse available apartments,
            view photos, and tell Daddy which one you prefer.
          </p>

        </div>
      </section>

      {/* Listings */}
      <section className="max-w-7xl mx-auto px-6 py-12">

        <h2 className="text-3xl font-bold mb-8">
          Available Apartments
        </h2>

        {apartments.length === 0 ? (
          <div className="bg-white p-10 rounded-xl shadow">
            <p>No apartments available yet.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">

            {apartments.map((apartment) => (

              <div
                key={apartment.id}
                className="
                  bg-white
                  rounded-2xl
                  overflow-hidden
                  shadow-lg
                  hover:shadow-xl
                  transition
                "
              >

                {apartment.cover_image ? (
                  <img
                    src={apartment.cover_image}
                    alt={apartment.title}
                    className="
                      w-full
                      h-56
                      object-cover
                    "
                  />
                ) : (
                  <div
                    className="
                      h-56
                      bg-gray-200
                      flex
                      items-center
                      justify-center
                    "
                  >
                    No Image
                  </div>
                )}

                <div className="p-6">

                  <h3 className="text-xl font-bold">
                    {apartment.title}
                  </h3>

                  <p className="text-gray-500 mt-2">
                    {apartment.location}
                  </p>

                  <p className="text-green-600 font-bold text-xl mt-3">
                    {apartment.price}
                  </p>

                  <p className="mt-4 text-gray-600 line-clamp-3">
                    {apartment.description}
                  </p>

                  <div className="mt-6 space-y-3">

                    <a
                      href={`/apartment/${apartment.id}`}
                      className="
                        block
                        bg-slate-800
                        text-white
                        text-center
                        py-3
                        rounded-lg
                        hover:bg-slate-700
                      "
                    >
                      View More Photos
                    </a>

                    <a
                      href="https://wa.me/2349065967438"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="
                        block
                        bg-green-600
                        text-white
                        text-center
                        py-3
                        rounded-lg
                        hover:bg-green-700
                      "
                    >
                      WhatsApp
                    </a>

                  </div>

                </div>

              </div>

            ))}

          </div>
        )}

      </section>

    </div>
  );
}