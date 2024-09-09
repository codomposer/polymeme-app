import { useToast } from "@chakra-ui/react";
import { CircleCheck, Info, OctagonAlert } from "lucide-react";

const useCustomToast = () => {
  const toast = useToast();

  const showToast = (
    status: "success" | "error" | "warning" | "info",
    options: ToastOptions = {}
  ) => {
    toast({
      title: options.title || getTitle(status),
      description: options.description || getDescription(status),
      status: status,
      duration: options.duration || 5000,
      isClosable: true,
      position: options.position || "bottom",
      variant: options.variant || "solid", // ['solid', 'subtle', 'left-accent', 'top-accent']
      icon: options.icon || getIcon(status),
      containerStyle: {
        backgroundColor: options.backgroundColor || "black",
        color: options.color || "white",
        borderRadius: options.borderRadius || "6px",
        border: options.border || "1px solid",
        borderColor: options.borderColor || "grey.500",
        ...options.containerStyle,
      },
      ...options,
    });
  };

  const getTitle = (status: "success" | "error" | "warning" | "info") => {
    switch (status) {
      case "success":
        return "Success!";
      case "error":
        return "Error!";
      case "warning":
        return "Warning!";
      case "info":
        return "Information!";
      default:
        return "Notification";
    }
  };

  const getDescription = (status: "success" | "error" | "warning" | "info") => {
    switch (status) {
      case "success":
        return "Your operation was successful!";
      case "error":
        return "Something went wrong. Please try again.";
      case "warning":
        return "Be cautious! Something might be off.";
      case "info":
        return "Here's some useful information.";
      default:
        return "This is a notification.";
    }
  };

  const getIcon = (status: "success" | "error" | "warning" | "info") => {
    switch (status) {
      case "success":
        return <CircleCheck size={18} color="#42A05D" />;
      case "error":
        return <OctagonAlert size={18} color="#D64B1F" />;
      case "warning":
        return <Info size={18} color="#CD3402" />;
      case "info":
        return <Info size={18} color="#3A91D0" />;
      default:
        return <Info size={18} color="#FFF" />;
    }
  };

  return { showToast };
};

export default useCustomToast;
