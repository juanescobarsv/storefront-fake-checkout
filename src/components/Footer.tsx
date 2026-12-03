const Footer = () => (
  <footer className="bg-amber-50 text-amber-950">
    <section id="about" className="scroll-mt-20 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold mb-3">About this demo</h2>
        <p className="max-w-2xl text-gray-700">
          ShopHere is a fake storefront made as a front-end exercise. Products,
          prices and discounts are sample data. The cart and wishlist counters
          work in the page only: there is no checkout, no account and no
          payment.
        </p>
      </div>
    </section>
    <section id="contact" className="scroll-mt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold mb-3">Contact</h2>
        <p className="text-gray-700">
          Source code and author:{" "}
          <a
            className="underline text-red-800"
            href="https://github.com/juanescobarsv/storefront-fake-checkout"
          >
            github.com/juanescobarsv/storefront-fake-checkout
          </a>
        </p>
      </div>
    </section>
  </footer>
);

export default Footer;
