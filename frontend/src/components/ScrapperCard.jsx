import React from "react";

function ScraperCard({ item }) {
  return (
    <div className="border rounded shadow p-4 flex flex-col gap-2 bg-white">
      {item.image && (
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-40 object-contain mb-2"
        />
      )}
      <h3 className="font-semibold text-lg">{item.title}</h3>
      <p className="text-xl font-bold text-green-700">
        {item.price?.toFixed(2)} ₺
      </p>
      {item.rating && (
        <p className="text-sm text-yellow-600">⭐ {item.rating}</p>
      )}
      <p className="text-sm text-gray-500">{item.storeName}</p>
      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="text-blue-600 underline text-sm"
        >
          Site Sayfası →
        </a>
      )}
    </div>
  );
}

export default ScraperCard;

