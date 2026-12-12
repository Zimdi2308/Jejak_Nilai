from pipeline import build_search, read_destinations, write_both

if __name__ == "__main__":
    write_both("search_index.json", build_search(read_destinations()))
    print("Wrote search_index.json")
