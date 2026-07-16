import { motion } from "framer-motion";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: React.ComponentType<any>;
}

export function PageHeader({ title, description, icon: Icon }: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="flex items-center gap-3 mb-2">
        {Icon && <Icon className="w-8 h-8 text-blue-500" />}
        <h1 className="text-3xl font-bold text-white">{title}</h1>
      </div>
      {description && (
        <p className="text-slate-400 text-lg">{description}</p>
      )}
    </motion.div>
  );
}
