from pipeline import read_destinations

if __name__ == "__main__":
    rows = read_destinations()
    print(f"Cleaned {len(rows)} destinations to data/processed/destinations.csv")
