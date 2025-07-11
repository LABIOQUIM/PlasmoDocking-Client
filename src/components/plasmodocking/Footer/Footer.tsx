import * as React from 'react';
import Image from 'next/image';
import Labioquim from '@/assents/logos/labioquim.png'
import Fiocruz from '@/assents/logos/fiocruz.png'
import Fiocruzro from '@/assents/logos/fiocruzro.png'
import Unir from '@/assents/logos/unir.jpeg'

const Footer: React.FC = () => {
  return (
    <footer className="bg-white flex flex-col md:flex-row items-center justify-around mt-10 p-4 border-t-2 border-orange-900">
      {/* Logo UNIR */}
      <div className="flex items-center justify-center mb-4 md:mb-0">
        <Image
          src={Unir}
          alt="UNIR"
          width={150}
          height={150}
          className="w-28 h-auto md:w-36"
        />
      </div>

      {/* Logo LABIOQUIM */}
      <div className="flex items-center justify-center mb-4 md:mb-0">
        <Image
          src={Labioquim}
          alt="LABIOQUIM"
          width={150}
          height={150}
          className="w-28 h-auto md:w-36"
        />
      </div>

      {/* Logo FIOCRUZ */}
      <div className="flex items-center justify-center mb-4 md:mb-0">
        <Image
          src={Fiocruz}
          alt="FIOCRUZ"
          width={180}
          height={180}
          className="w-32 h-auto md:w-40"
        />
      </div>

      {/* Logo FIOCRUZ RO */}
      <div className="flex items-center justify-center mb-4 md:mb-0">
        <Image
          src={Fiocruzro}
          alt="FIOCRUZ RO"
          width={180}
          height={180}
          className="w-32 h-auto md:w-40"
        />
      </div>
    </footer>
  );
};

export default Footer;
