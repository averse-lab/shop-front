import { FC } from "react";

import clsx from "clsx";

import { Locale } from "@lib/i18n/types";
import { getDictionary } from "@lib/i18n/utils";
import { getPrivacyPolicy } from "@lib/shopify";
import { getSupportedLanguageCodeFromLocale } from "@lib/utils";

type Params = {
  lang: Locale;
};

type IProps = {
  params: Params;
};

const PrivacyPolicyPage: FC<IProps> = async (props) => {
  const { params } = props;
  const { lang } = params;

  const legal = await getPrivacyPolicy({
    lang: getSupportedLanguageCodeFromLocale(lang),
  });

  const dictionary = await getDictionary(lang);

  return (
    <div className='bg-white'>
      <div className={clsx("px-6 py-8 lg:px-12", "flex flex-col gap-4")}>
        <h1 className={clsx("text-4xl font-bold uppercase")}>{dictionary.pages.privacyPolicy}</h1>
        <div dangerouslySetInnerHTML={{ __html: legal.body }} />
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
