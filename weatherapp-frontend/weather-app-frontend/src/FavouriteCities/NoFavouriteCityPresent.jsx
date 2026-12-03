const NoFavouriteCityPresent = () => (
  <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
    <div className="w-full max-w-xl rounded-3xl bg-black/20 p-8 text-center text-purple-900 shadow-xl backdrop-blur-[80px]">
      <h2 className="mb-5 text-xl font-semibold">
        We&apos;re happy you&apos;re here.
      </h2>
      <svg
        className="mx-auto mb-8 h-72 w-72 max-w-full"
        viewBox="0 0 240 200"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label="Sun behind a cloud"
      >
        <g stroke="#100A63" strokeWidth="8">
          <path d="M120 15v20M55 42l14 14m102-14-14 14M30 100h20m140 0h20" />
          <circle cx="120" cy="82" r="42" fill="#F3B43F" />
          <path
            d="M72 157a30 30 0 0 1 2-60 48 48 0 0 1 91-14 34 34 0 0 1 43 33 28 28 0 0 1-3 56H72a30 30 0 0 1 0-60"
            fill="#BDC9D2"
          />
        </g>
      </svg>
      <p className="text-base font-semibold">
        It seems you haven&apos;t added any favourite cities yet. Feel free to
        add one and come back here!
      </p>
    </div>
  </div>
);

export default NoFavouriteCityPresent;
