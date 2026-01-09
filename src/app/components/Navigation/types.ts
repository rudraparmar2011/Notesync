export type RootStackParamList = {
    Home : undefined;

    Splash: undefined;

    Login: undefined;

    SignUp: undefined;

    SelectSem: {
      year: string;
      yearId: string;
    };

    SelectDept: {
      yearId: string;
      year: string;
      semester: string;
    };

    SelectSub: {
      year: string;
      department: string;
      yearId: string;
      semester: string;
    };

    PdfList: {
      year: string;
      semester: string;
      department: string;
      subject: string;
    };

    PdfScreen: {
      url: string;
      name: string;
    };
    
  };
  