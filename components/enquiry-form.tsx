"use client";

import { useState } from "react";

export function EnquiryForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [who, setWho] = useState("shop");
  const [message, setMessage] = useState("");
  const [attach, setAttach] = useState(true);
  const [ref, setRef] = useState("");

  return (
    <form
      className="panel"
      onSubmit={(event) => {
        event.preventDefault();
        const reference = `ENQ-DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
        const kit = attach ? sessionStorage.getItem("cctvmarket-kit") : null;
        sessionStorage.setItem(
          "cctvmarket-enquiry",
          JSON.stringify({ reference, name, phone, city, who, message: message.slice(0, 1000), kit, at: new Date().toISOString() }),
        );
        setRef(reference);
      }}
    >
      <label>
        Name
        <input value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      <label>
        Phone
        <input value={phone} onChange={(event) => setPhone(event.target.value)} required />
      </label>
      <label>
        City
        <input value={city} onChange={(event) => setCity(event.target.value)} required />
      </label>
      <label>
        Who is asking
        <select value={who} onChange={(event) => setWho(event.target.value)}>
          <option value="home">Homeowner</option>
          <option value="shop">Shop</option>
          <option value="apartment">Apartment association</option>
          <option value="installer">Installer</option>
        </select>
      </label>
      <label>
        What should be covered
        <textarea value={message} maxLength={1000} onChange={(event) => setMessage(event.target.value)} required />
      </label>
      <label className="check">
        <input type="checkbox" checked={attach} onChange={(event) => setAttach(event.target.checked)} />
        <span>Keep the current kit list with this note, if this browser has one.</span>
      </label>
      <button className="btn primary" type="submit">
        Save enquiry on this device
      </button>
      {ref && (
        <p className="note">
          Saved as {ref}. It stays in this browser only. It was not emailed, and this demo does not say installation is available in {city || "your city"}.
        </p>
      )}
    </form>
  );
}
