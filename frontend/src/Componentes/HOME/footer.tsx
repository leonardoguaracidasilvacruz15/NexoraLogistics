import Image from "next/image";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import {
  FaInstagram,
  FaFacebookF,
  FaLinkedinIn,
  FaYoutube,
} from "react-icons/fa";

export default function Footer() {
  return (
    <footer id="contato" className="bg-[#03152e] px-8 py-12 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-10">
        {/* LOGO E REDES */}
        <div>
          <Image
            src="/imagem/logo.png"
            alt="NEXORA Logistics"
            width={230}
            height={80}
            className="w-[230px] h-auto"
          />

          <p className="mt-4 text-sm leading-6 text-gray-300">
            Logística que conecta negócios e impulsiona resultados.
          </p>

          <div className="mt-5 flex gap-4">
            <FaLinkedinIn size={21} />
            <FaInstagram size={21} />
            <FaFacebookF size={21} />
            <FaYoutube size={21} />
          </div>
        </div>
        {/* FIM LOGO E REDES */}

        {/* NAVEGAÇÃO */}
        <div>
          <h3 className="font-bold">NAVEGAÇÃO</h3>

          <div className="mt-4 flex flex-col gap-2 text-sm text-gray-300">
            <Link href="/">Início</Link>

            <Link href="#servicos">Serviços</Link>

            <Link href="#como-funciona">Como funciona</Link>

            <Link href="#sobre">Sobre nós</Link>

            <Link href="#contato">Contato</Link>
          </div>
        </div>
        {/* FIM NAVEGAÇÃO */}

        {/* SERVIÇOS */}
        <div>
          <h3 className="font-bold">SERVIÇOS</h3>

          <div className="mt-4 flex flex-col gap-2 text-sm text-gray-300">
            <p>Transporte rodoviário</p>
            <p>Pequenas e médias cargas</p>
            <p>Transporte empresarial</p>
            <p>Rastreamento de operações</p>
          </div>
        </div>
        {/* FIM SERVIÇOS */}

        {/* SUPORTE */}
        <div>
          <h3 className="font-bold">SUPORTE</h3>

          <div className="mt-4 flex flex-col gap-2 text-sm text-gray-300">
            <p>Central de ajuda</p>
            <p>Fale conosco</p>
            <p>Política de privacidade</p>
            <p>Termos de uso</p>
          </div>
        </div>
        {/* FIM SUPORTE */}

        {/* CONTATO */}
        <div>
          <h3 className="font-bold">CONTATO</h3>

          <div className="mt-4 flex flex-col gap-4 text-sm text-gray-300">
            <div className="flex items-center gap-3">
              <Phone size={18} />
              <span>(11) 4000-1234</span>
            </div>

            <div className="flex items-center gap-3">
              <Mail size={18} />
              <span>contato@nexora.com.br</span>
            </div>

            <div className="flex items-start gap-3">
              <MapPin size={18} />

              <span>
                Av. das Nações Unidas, 12500
                <br />
                São Paulo - SP
              </span>
            </div>

            {/* TRABALHE CONOSCO */}
            <Link href="/cadastrosetor" className="transition hover:text-white">
              Trabalhe Conosco
            </Link>
          </div>
        </div>
        {/* FIM CONTATO */}
      </div>

      {/* COPYRIGHT */}
      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 text-center text-sm text-gray-400">
        © 2026 NEXORA Logistics. Todos os direitos reservados.
      </div>
      {/* FIM COPYRIGHT */}
    </footer>
  );
}
