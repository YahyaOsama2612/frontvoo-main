import React from "react";
import { useNavigate } from "react-router-dom";
import IconDash from "../ui/IconDash";

const AddAll = ({ navGo, name }) => {
  const navigate = useNavigate();

  return (
    <div className="relative flex items-center justify-center w-full px-4 py-4 md:px-6">
      {/* Back Button (always left) */}
      <button
        onClick={() => navigate(navGo)}
        className="absolute left-4 md:left-6 p-2 rounded-lg hover:bg-gray-100 transition"
      >
        <IconDash
          width={24}
          height={24}
          tone="#4B25AD"
          icon="M14.369 15.9496L22.5296 7.88571C22.959 7.45891 23.2 6.88156 23.2 6.27976C23.2 5.67796 22.959 5.10061 22.5296 4.67381C22.3153 4.4603 22.0604 4.29084 21.7795 4.17519C21.4985 4.05954 21.1972 4 20.8929 4C20.5886 4 20.2873 4.05954 20.0064 4.17519C19.7254 4.29084 19.4705 4.4603 19.2562 4.67381L9.48188 14.3323C9.26581 14.5441 9.09431 14.796 8.97728 15.0736C8.86024 15.3512 8.79999 15.6489 8.79999 15.9496C8.79999 16.2504 8.86024 16.5481 8.97728 16.8257C9.09431 17.1033 9.26581 17.3552 9.48188 17.567L19.2562 27.3394C19.4716 27.5505 19.727 27.7175 20.0079 27.8309C20.2888 27.9442 20.5895 28.0017 20.8929 28C21.1963 28.0017 21.497 27.9442 21.7779 27.8309C22.0588 27.7175 22.3142 27.5505 22.5296 27.3394C22.959 26.9126 23.2 26.3352 23.2 25.7334C23.2 25.1316 22.959 24.5543 22.5296 24.1275L14.369 15.9496Z"
        />
      </button>

      {/* Title */}
      <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-semibold text-three text-center">
        {name}
      </h3>
    </div>
  );
};

export default AddAll;
