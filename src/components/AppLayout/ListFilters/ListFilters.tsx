import { type SearchPageProps } from "@dashboard/types";
import { type ReactNode } from "react";

import { ExpressionFilterPanel, ExpressionFilters } from "./components/ExpressionFilters";
import { LegacyFiltersPresetsAlert } from "./components/LegacyFiltersPresetsAlert";
import SearchInput from "./components/SearchInput";
import styles from "./ListFilters.module.css";

interface ListFiltersProps extends SearchPageProps {
  searchPlaceholder: string;
  actions?: ReactNode;
  showSearchTooltip?: boolean;
}

export const ListFilters = ({
  initialSearch,
  searchPlaceholder,
  onSearchChange,
  actions,
  showSearchTooltip,
}: ListFiltersProps) => (
  <>
    <LegacyFiltersPresetsAlert />
    <div className={styles.root}>
      <div className={styles.bar}>
        <div className={styles.filters}>
          <ExpressionFilters />
          <div className={styles.search}>
            <SearchInput
              initialSearch={initialSearch}
              placeholder={searchPlaceholder}
              onSearchChange={onSearchChange}
              showSearchTooltip={showSearchTooltip}
            />
          </div>
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      <ExpressionFilterPanel />
    </div>
  </>
);

ListFilters.displayName = "FilterBar";
